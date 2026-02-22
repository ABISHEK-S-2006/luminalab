document.addEventListener('DOMContentLoaded', () => {
    // 1. Initialize Genome Grid
    const genomeGrid = document.getElementById('genome-grid');
    if (genomeGrid) {
        for (let i = 0; i < 60; i++) {
            const cell = document.createElement('div');
            cell.className = 'genome-cell';
            if (Math.random() > 0.7) cell.classList.add('active');
            genomeGrid.appendChild(cell);
        }

        setInterval(() => {
            const cells = document.querySelectorAll('.genome-cell');
            const randomIdx = Math.floor(Math.random() * cells.length);
            cells[randomIdx].classList.toggle('active');
        }, 300);
    }

    // 2. Real-time Stat Simulation
    const tempVal = document.getElementById('temp-val');
    const phVal = document.getElementById('ph-val');
    if (tempVal && phVal) {
        setInterval(() => {
            const temp = (36.8 + Math.random() * 0.4).toFixed(1);
            const ph = (7.2 + Math.random() * 0.1).toFixed(2);
            tempVal.textContent = `${temp}°C`;
            phVal.textContent = ph;
        }, 2000);
    }

    // 3. Smooth Scrolling
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });

    // 4. Header Scroll Effect
    const header = document.getElementById('header');
    if (header) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                header.style.background = 'rgba(5, 5, 8, 0.95)';
                header.style.padding = '1rem 0';
            } else {
                header.style.background = 'rgba(5, 5, 8, 0.8)';
                header.style.padding = '1.5rem 0';
            }
        });
    }

    // 5. PubMed Fetch logic
    window.fetchPubMedData = async function () {
        const pubFeed = document.getElementById('pub-feed');
        if (!pubFeed) return;
        pubFeed.innerHTML = '<div class="loading-spinner"></div>';
        try {
            const searchTerm = "biotechnology[MeSH Terms] OR CRISPR[Title/Abstract]";
            const searchUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=${encodeURIComponent(searchTerm)}&retmode=json&retmax=5&sort=pub+date`;
            const searchData = await (await fetch(searchUrl)).json();
            const ids = searchData.esearchresult.idlist.join(',');
            const summaryUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=${ids}&retmode=json`;
            const summaryData = await (await fetch(summaryUrl)).json();
            pubFeed.innerHTML = '';
            searchData.esearchresult.idlist.forEach(id => {
                const art = summaryData.result[id];
                if (art) {
                    const item = document.createElement('div');
                    item.className = 'pub-item animate-in';
                    item.innerHTML = `<div class="pub-meta">${art.fulljournalname || "PubMed"} • ${art.pubdate}</div><div class="pub-title">${art.title}</div><a href="https://pubmed.ncbi.nlm.nih.gov/${id}/" target="_blank" class="pub-link">Read Full Study →</a>`;
                    pubFeed.appendChild(item);
                }
            });
        } catch (e) {
            pubFeed.innerHTML = '<div class="pub-meta" style="color:#ff4d4d">Error connecting to PubMed API.</div>';
        }
    };

    // 6. News Hub Multi-Source Fetch
    window.fetchNewsHubData = async function () {
        const newsFeed = document.getElementById('news-feed');
        const sourceFilter = document.getElementById('news-source-filter').value;
        if (!newsFeed) return;
        newsFeed.innerHTML = '<div class="loading-spinner"></div>';
        const newsItems = [];
        try {
            if (sourceFilter === 'all' || sourceFilter === 'pubmed') {
                const pmSearchUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=biotechnology+genetics+CRISPR&retmode=json&retmax=3&sort=pub+date`;
                const pmSearchData = await (await fetch(pmSearchUrl)).json();
                const ids = pmSearchData.esearchresult.idlist.join(',');
                if (ids) {
                    const pmSumData = await (await fetch(`https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=${ids}&retmode=json`)).json();
                    pmSearchData.esearchresult.idlist.forEach(id => {
                        const art = pmSumData.result[id];
                        if (art) newsItems.push({ title: art.title, source: 'PubMed', sourceClass: 'badge-pubmed', date: art.pubdate, category: 'BIOTECH', link: `https://pubmed.ncbi.nlm.nih.gov/${id}/` });
                    });
                }
            }
            if (sourceFilter === 'all' || sourceFilter === 'arxiv') {
                const arxivRes = await fetch(`https://export.arxiv.org/api/query?search_query=cat:q-bio.BM+OR+cat:q-bio.GN&start=0&max_results=3&sortBy=submittedDate&sortOrder=descending`);
                const arxivText = await arxivRes.text();
                const parser = new DOMParser();
                const xmlDoc = parser.parseFromString(arxivText, "text/xml");
                const entries = xmlDoc.getElementsByTagName("entry");
                for (let i = 0; i < entries.length; i++) {
                    const entry = entries[i];
                    newsItems.push({ title: entry.getElementsByTagName("title")[0].textContent.trim(), source: 'ArXiv', sourceClass: 'badge-arxiv', date: new Date(entry.getElementsByTagName("published")[0].textContent).toLocaleDateString(), category: 'Q-BIO', link: entry.getElementsByTagName("id")[0].textContent });
                }
            }
            newsFeed.innerHTML = '';
            newsItems.forEach(item => {
                const newsCard = document.createElement('div');
                newsCard.className = 'news-item animate-in';
                newsCard.innerHTML = `<div class="news-header"><span class="news-source-badge ${item.sourceClass}">${item.source}</span><span class="news-category">${item.category}</span></div><div class="news-title">${item.title}</div><div class="news-footer"><span class="news-date">${item.date}</span><a href="${item.link}" target="_blank" class="news-official-link">Official Paper →</a></div>`;
                newsFeed.appendChild(newsCard);
            });
        } catch (e) { newsFeed.innerHTML = '<div class="news-date" style="color:#ff4d4d">Error fetching news hub data.</div>'; }
    };

    fetchNewsHubData();

    // --- WORKBENCH SIMULATIONS ---
    const setupInputSync = (inputId, displayId) => {
        const input = document.getElementById(inputId);
        const display = document.getElementById(displayId);
        if (input && display) {
            input.addEventListener('input', () => { display.textContent = input.value; });
        }
    };
    setupInputSync('pcr-anneal-input', 'pcr-anneal-val');
    setupInputSync('gel-volt-input', 'gel-volt-val');
    setupInputSync('cent-speed-input', 'cent-speed-val');
    setupInputSync('plate-max-input', 'plate-max-val');
    setupInputSync('ms-noise-input', 'ms-noise-val');
    setupInputSync('dock-affinity-input', 'dock-affinity-val');
    setupInputSync('growth-glu-input', 'growth-glu-val');

    window.togglePCR = function () {
        const btn = document.querySelector('#pcr-model .btn');
        const tempDisp = document.getElementById('pcr-temp');
        const phaseDisp = document.getElementById('pcr-phase');
        const cycles = parseInt(document.getElementById('pcr-cycles-input').value) || 30;
        const annealTemp = document.getElementById('pcr-anneal-input').value;
        let cycle = 0;
        btn.disabled = true;
        const runLoop = () => {
            if (cycle >= 3) {
                phaseDisp.textContent = `Completed ${cycles} cycles - DNA Amplified 2^${cycles / 10}x10^9`;
                tempDisp.textContent = "4";
                btn.disabled = false;
                return;
            }
            phaseDisp.textContent = `Cycle ${cycle + 1}: Denaturing (95°C)`; tempDisp.textContent = "95";
            setTimeout(() => {
                phaseDisp.textContent = `Cycle ${cycle + 1}: Annealing (${annealTemp}°C)`; tempDisp.textContent = annealTemp;
                setTimeout(() => {
                    phaseDisp.textContent = `Cycle ${cycle + 1}: Extension (72°C)`; tempDisp.textContent = "72";
                    cycle++; setTimeout(runLoop, 1500);
                }, 1500);
            }, 1500);
        };
        runLoop();
    };

    const plateWells = document.getElementById('plate-wells');
    if (plateWells) {
        for (let i = 0; i < 96; i++) {
            const well = document.createElement('div');
            well.className = 'well';
            plateWells.appendChild(well);
        }
    }
    window.scanPlate = function () {
        const wells = document.querySelectorAll('.well');
        const maxConc = parseInt(document.getElementById('plate-max-input').value) / 100;
        wells.forEach(well => { well.style.background = `rgba(112, 0, 255, ${Math.random() * maxConc})`; });
    };

    window.runGel = function () {
        const lanes = document.querySelectorAll('.gel-lane');
        const speedMultiplier = parseInt(document.getElementById('gel-volt-input').value) / 100;
        lanes.forEach(lane => {
            lane.innerHTML = '';
            for (let i = 0; i < 3; i++) {
                const band = document.createElement('div');
                band.className = 'dna-band'; band.style.top = '0px'; lane.appendChild(band);
                setTimeout(() => {
                    band.style.transition = `top ${(1 / speedMultiplier) * 2000}ms linear`;
                    band.style.top = `${40 + i * 30 + Math.random() * 20}px`;
                }, 100);
            }
        });
    };

    const dnaInput = document.getElementById('dna-input');
    if (dnaInput) {
        const updateStats = () => {
            const val = dnaInput.value.toUpperCase().replace(/[^ATGC]/g, '');
            const gs = (val.match(/G/g) || []).length;
            const cs = (val.match(/C/g) || []).length;
            const gc = val.length ? (((gs + cs) / val.length) * 100).toFixed(1) : 0;
            document.getElementById('gc-count').textContent = `${gc}%`;
            document.getElementById('seq-size').textContent = `${val.length} bp`;
        };
        dnaInput.addEventListener('input', updateStats);
        updateStats();
    }
    window.insertRandomDNA = function () {
        let seq = ""; const bases = ['A', 'T', 'G', 'C'];
        for (let i = 0; i < 80; i++) seq += bases[Math.floor(Math.random() * 4)];
        dnaInput.value = seq; dnaInput.dispatchEvent(new Event('input'));
    };

    let centrifugeOn = false; let rotorAngle = 0;
    window.toggleCentrifuge = function () {
        centrifugeOn = !centrifugeOn;
        const rotor = document.getElementById('cent-rotor');
        const rpmDisp = document.getElementById('rpm-val');
        const targetRPM = parseInt(document.getElementById('cent-speed-input').value);
        if (centrifugeOn) {
            let rpm = 0;
            const spin = () => {
                if (!centrifugeOn) return;
                rotorAngle += (rpm / 1000) * 10; rotor.style.transform = `rotate(${rotorAngle}deg)`;
                if (rpm < targetRPM) rpm += 200; else if (rpm > targetRPM) rpm -= 200;
                rpmDisp.textContent = rpm.toLocaleString(); requestAnimationFrame(spin);
            };
            spin();
        } else { rpmDisp.textContent = "0"; }
    };

    window.generateMS = function () {
        const peaks = document.getElementById('ms-peaks');
        const noise = parseInt(document.getElementById('ms-noise-input').value) / 100;
        peaks.innerHTML = '';
        for (let i = 0; i < 40; i++) {
            const peak = document.createElement('div');
            peak.style.width = '4px'; peak.style.background = 'var(--primary)';
            const h = (Math.random() > 0.9) ? 80 + Math.random() * 20 : Math.random() * 30;
            peak.style.height = `${Math.min(100, h + (Math.random() * noise * 50))}%`;
            peaks.appendChild(peak);
        }
    };

    window.runFlow = function () {
        const plot = document.getElementById('flow-plot');
        const cellCount = parseInt(document.getElementById('flow-count-input').value) || 200;
        plot.innerHTML = '';
        for (let i = 0; i < cellCount; i++) {
            const dot = document.createElement('div');
            dot.style.position = 'absolute'; dot.style.width = '2px'; dot.style.height = '2px'; dot.style.borderRadius = '50%';
            dot.style.background = Math.random() > 0.5 ? 'var(--primary)' : 'var(--accent)';
            dot.style.left = `${20 + Math.random() * 60 + (Math.random() > 0.8 ? 20 : 0)}%`;
            dot.style.top = `${20 + Math.random() * 60 + (Math.random() > 0.8 ? 20 : 0)}%`;
            plot.appendChild(dot);
        }
    };

    window.findPAM = function () {
        const seqDisp = document.getElementById('crispr-seq');
        const pamDisp = document.getElementById('pam-status');
        const pamMotif = document.getElementById('pam-input').value.toUpperCase();
        const seq = dnaInput.value.toUpperCase().replace(/[^ATGC]/g, '');
        if (!seq) return;
        let i = 0; const regex = new RegExp(pamMotif.replace('N', '.'), 'g');
        const scan = setInterval(() => {
            seqDisp.textContent = seq.substring(i, i + 20) || "...";
            const sub = seq.substring(i, i + 3);
            if (sub.length === 3 && sub.match(regex)) {
                pamDisp.textContent = `PAM '${sub}' Found at position ${i}!`; pamDisp.style.color = '#00ff88'; clearInterval(scan);
            }
            i++; if (i > seq.length) { pamDisp.textContent = "Finished. PAM not found."; clearInterval(scan); }
        }, 30);
    };

    window.startDocking = function () {
        const ligand = document.getElementById('ligand');
        const affinity = parseInt(document.getElementById('dock-affinity-input').value);
        const drift = (100 - affinity) / 5;
        ligand.style.top = `${50 + (Math.random() * drift - drift / 2)}%`;
        ligand.style.left = `${50 + (Math.random() * drift - drift / 2)}%`;
        setTimeout(() => { if (affinity > 50) ligand.style.boxShadow = `0 0 ${affinity / 5}px var(--accent)`; }, 2000);
    };

    window.startGrowth = function () {
        const viz = document.getElementById('growth-viz');
        const odDisp = document.getElementById('od-val');
        const glucose = parseInt(document.getElementById('growth-glu-input').value) / 50;
        viz.innerHTML = ''; let od = 0.05; let t = 0;
        const grow = setInterval(() => {
            od *= 1.05 + (glucose * 0.1); odDisp.textContent = od.toFixed(3);
            const dot = document.createElement('div');
            dot.style.position = 'absolute'; dot.style.width = '4px'; dot.style.height = '4px'; dot.style.background = 'var(--primary)'; dot.style.borderRadius = '50%';
            dot.style.left = `${t * 3}%`; dot.style.bottom = `${Math.min(100, od * 8)}%`;
            viz.appendChild(dot);
            t++; if (t > 33 || od > 12) clearInterval(grow);
        }, 150);
    };

    // --- PDF INTELLIGENCE ---
    const pdfUpload = document.getElementById('pdf-upload');
    const dropZone = document.getElementById('drop-zone');
    if (pdfUpload && dropZone) {
        pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.4.120/pdf.worker.min.js';
        const updateStatus = (text, type = 'active') => {
            const st = document.getElementById('status-text');
            const sd = document.querySelector('.status-dot');
            if (st && sd) { st.textContent = text; sd.className = 'status-dot ' + type; }
        };
        const extractBiotechData = (text) => {
            const pm = text.match(/(\d+)\s*cycles/i); if (pm) document.getElementById('pcr-cycles-input').value = pm[1];
            const dm = text.match(/[ATGC]{30,}/i); if (dm) { dnaInput.value = dm[0].toUpperCase(); dnaInput.dispatchEvent(new Event('input')); }
        };
        window.runSampleAnalysis = function () {
            updateStatus('Analyzing sample report...', 'active');
            setTimeout(() => {
                extractBiotechData("Cycle Count: 35 cycles. Sequence: ATGCGTACGTTAGCTAGCTAGCTAGCTAGCTAGCTGATCGTAGC.");
                updateStatus('Analysis Successful', 'success');
            }, 1000);
        };
    }

    // --- MOLECULAR BIOLOGY ---
    const codonTable = { 'AAA': 'Lys', 'AAG': 'Lys', 'GAA': 'Glu', 'GAG': 'Glu', 'UAA': 'STOP', 'AUG': 'Met' /* simplified */ };
    const createNTRow = (seq) => {
        const row = document.createElement('div'); row.className = 'nt-row';
        seq.split('').forEach(b => {
            const nt = document.createElement('div'); nt.className = `nt nt-${b.toLowerCase()}`; nt.textContent = b; row.appendChild(nt);
        });
        return row;
    };
    window.startMolReplication = function () {
        const seq = document.getElementById('mol-dna-input').value.toUpperCase().replace(/[^ATGC]/g, '');
        const viz = document.getElementById('mol-viz-container'); viz.innerHTML = '';
        viz.appendChild(createNTRow(seq));
        setTimeout(() => {
            const comp = seq.split('').map(b => ({ 'A': 'T', 'T': 'A', 'G': 'C', 'C': 'G' }[b])).join('');
            const row = createNTRow(comp); row.style.opacity = '0'; viz.appendChild(row);
            setTimeout(() => row.style.opacity = '1', 100);
        }, 800);
    };

    // --- AI HUB & COPILOT ---
    let currentModel = 'llama-bio';
    let assistantName = 'Lumina';
    let assistantPersona = 'partner';

    let pendingModel = 'llama-bio';

    // Trained Knowledge Base (Simulated) - Comprehensive Biotech Data
    const biotechKB = {
        "pcr": "PCR (Polymerase Chain Reaction) is used to amplify DNA. Steps: Denaturation (95°C), Annealing (50-65°C), Extension (72°C) with Taq polymerase.",
        "crispr": "CRISPR-Cas9 is a site-specific genome editing tool using gRNA to direct Cas9 nuclease to cut DNA. It's revolutionizing gene therapy and crop science.",
        "gel": "Gel Electrophoresis separates macromolecules (DNA, RNA, proteins) by size and charge. Smaller fragments move faster toward the positive anode through agarose.",
        "centrifuge": "Centrifugation separates mixtures using centrifugal force. It's crucial for cell harvesting, organelle isolation, and nucleic acid purification.",
        "protein": "Proteins are folded chains of amino acids. Their 3D structure (Primary to Quaternary) determines their biological function and molecular interactions.",
        "insulin": "A peptide hormone produced by the pancreas. LuminaLab models its folding kinetics for large-scale recombinant insulin production simulations.",
        "dna": "Deoxyribonucleic acid is the blueprint of life, carrying genetic instructions for development, functioning, and reproduction in all known organisms.",
        "sequencing": "NGS (Next-Generation Sequencing) allows high-throughput, parallelized sequencing of genomes. Essential for personalized medicine and metagenomics.",
        "elisa": "ELISA (Enzyme-Linked Immunosorbent Assay) is a plate-based assay for detecting and quantifying substances such as peptides, proteins, and antibodies.",
        "western blot": "Western Blotting is an analytical technique used to detect specific protein molecules from among a complex mixture of proteins.",
        "mass spec": "Mass Spectrometry measures the mass-to-charge ratio of ions to identify and quantify molecules in simple and complex mixtures.",
        "flow cytometry": "Flow Cytometry is a technology that rapidly analyzes single cells as they flow past lasers, measuring size, granularity, and fluorescence markers.",
        "hplc": "High-Performance Liquid Chromatography separates, identifies, and quantifies components in a mixture based on their interactions with stationary/mobile phases.",
        "alphafold": "DeepMind's AlphaFold is an AI system that predicts a protein's 3D structure from its amino acid sequence with high accuracy.",
        "cloning": "Molecular cloning involves inserting a DNA fragment into a vector (like a plasmid) to replicate it in a host organism (often E. coli).",
        "transfection": "Transfection is the localized entry of nucleic acids into eukaryotic cells using non-viral methods like lipofection or electroporation.",
        "biosensor": "An analytical device that combines a biological component with a physicochemical detector to detect a chemical substance.",
        "nanopore": "Nanopore sequencing is a third-generation method that sequences single molecules of DNA or RNA as they pass through a biological pore.",
        "synthetic biology": "SynBio involves redesigning organisms for useful purposes by engineering them to have new abilities (e.g., producing biofuels).",
        "pluripotent": "Pluripotent stem cells have the capacity to self-renew and can differentiate into any cell type of the three germ layers.",
        "monoclonal": "Monoclonal antibodies (mAbs) are made by identical immune cells that are all clones of a unique parent cell, used in targeted therapy.",
        "biopharmaceutical": "Any pharmaceutical drug product manufactured in, extracted from, or semi-synthesized from biological sources.",
        "bioreactor": "A vessel that carries out a biological process under controlled conditions, used for growing organisms or producing metabolites.",
        "plasmid": "A small, circular, double-stranded DNA molecule that is distinct from a cell's chromosomal DNA, commonly used in molecular cloning.",
        "ligand": "A molecule that binds to another (usually larger) molecule, often a protein, to trigger a biological signal or reaction.",
        "nmr": "Nuclear Magnetic Resonance spectroscopy is used to determine the structure of molecules, especially proteins and nucleic acids, in solution.",
        "foundry": "A robotic facility for high-throughput biological engineering, often used in synthetic biology to test thousands of genetic designs.",
        "founder": "LuminaLab was founded in 2026 to bridge the gap between virtual simulation and real-world biotech innovation.",
        "abishek": "LuminaLab is a lead architect in bio-computation, visioning a future where research is accessible to all."
    };

    window.toggleModelHub = function () {
        const hub = document.getElementById('model-hub');
        if (hub) hub.classList.toggle('active');

        // Populate inputs with current values when opening
        if (hub && hub.classList.contains('active')) {
            document.getElementById('ai-custom-name').value = assistantName;
            document.getElementById('ai-persona-select').value = assistantPersona;
        }
    };

    window.selectModel = function (modelId, element) {
        pendingModel = modelId;
        document.querySelectorAll('.model-hub-card').forEach(card => card.classList.remove('active'));
        element.classList.add('active');
        const speeds = { 'llama-bio': 42, 'galactica': 18, 'biogpt': 95 };
        const inf = document.getElementById('inf-speed');
        if (inf) inf.textContent = `${speeds[modelId]} tokens/s`;
    };

    window.saveAISettings = function () {
        assistantName = document.getElementById('ai-custom-name').value || 'Lumina';
        assistantPersona = document.getElementById('ai-persona-select').value;
        currentModel = pendingModel;

        const input = document.getElementById('copilot-input');
        if (input) input.placeholder = `Message ${assistantName}...`;

        const greetingH1 = document.querySelector('#copilot-greeting h1');
        if (greetingH1) {
            greetingH1.textContent = `Nice to see you, Abishek. ${assistantName} (${currentModel}) is ready.`;
        }

        // Toggle connector status if local node state changed
        toggleAIConnector();

        // Close modal
        toggleModelHub();

        console.log(`AI Configuration Saved: ${assistantName} | ${assistantPersona} | ${currentModel}`);
    };

    window.toggleAIConnector = function () {
        const toggle = document.getElementById('llm-connector-toggle');
        const label = document.getElementById('connector-label');
        const status = document.getElementById('ai-engine-status');
        if (!toggle || !label || !status) return;

        if (toggle.checked) {
            label.textContent = "CONNECTED";
            label.style.color = "var(--primary)";
            status.textContent = `Engine: ${currentModel} (Local Node)`;
        } else {
            label.textContent = "OFF";
            label.style.color = "rgba(255, 255, 255, 0.4)";
            status.textContent = `Engine: ${currentModel} (Distributed)`;
        }
    };

    window.sendCopilotMessage = function () {
        const input = document.getElementById('copilot-input');
        const chatArea = document.getElementById('copilot-chat-area');
        const queryText = input.value.trim();
        if (!queryText || !chatArea) return;

        // User Message
        const userMsg = document.createElement('div');
        userMsg.className = 'copilot-msg user animate-in';
        userMsg.textContent = queryText;
        chatArea.appendChild(userMsg);

        // Hide greeting
        const greeting = document.getElementById('copilot-greeting');
        if (greeting && greeting.style.display !== 'none') {
            greeting.style.opacity = '0';
            setTimeout(() => greeting.style.display = 'none', 500);
        }

        input.value = '';

        // AI Thinking State
        const aiMsg = document.createElement('div');
        aiMsg.className = 'copilot-msg ai animate-in';
        aiMsg.innerHTML = `<div class="loading-spinner-small"></div> ${assistantName} is analyzing nodes...`;
        chatArea.appendChild(aiMsg);

        // Simulation of Reasoning Process
        const query = queryText.toLowerCase();
        let answer = `Bio-intelligence nodes suggest that current research parameters are optimal for "${query}". No specific anomaly detected.`;

        // Check Knowledge Base
        for (const [key, value] of Object.entries(biotechKB)) {
            if (query.includes(key)) {
                answer = value;
                break;
            }
        }

        const thinkingSteps = [
            "Initializing bio-neural sub-nodes...",
            `Scanning NCBI databases for "${query}"...`,
            "Calculating molecular interference...",
            "Finalizing response optimization..."
        ];

        let stepIdx = 0;
        const thinkingInterval = setInterval(() => {
            if (stepIdx < thinkingSteps.length) {
                aiMsg.innerHTML = `<div class="loading-spinner-small"></div> <strong>${assistantName}:</strong> ${thinkingSteps[stepIdx]}`;
                stepIdx++;
            } else {
                clearInterval(thinkingInterval);
                const prefixes = {
                    partner: "Strategic Insight: ",
                    analyst: "Data Analysis: ",
                    reviewer: "Peer Review: ",
                    engineer: "Engineering Specs: "
                };
                aiMsg.innerHTML = `<strong>${prefixes[assistantPersona]}</strong> ${answer}<br><br><small style="opacity:0.5">Source: Lumina-Think ${currentModel} Optimized Core</small>`;
                chatArea.scrollTop = chatArea.scrollHeight;
            }
        }, 600);
    };
    window.queryTerminal = function () {
        const input = document.getElementById('terminal-input');
        const term = document.getElementById('research-terminal');
        const queryText = input.value?.trim();
        if (!queryText || !term) return;

        const userLine = document.createElement('div');
        userLine.className = 'term-line color-primary';
        userLine.textContent = `> User: ${queryText}`;
        term.appendChild(userLine);
        input.value = '';

        const aiLine = document.createElement('div');
        aiLine.className = 'term-line';
        const query = queryText.toLowerCase();
        let termResp = `Processing biological query... Analysis reveals standard parameters for ${currentModel}.`;

        for (const [key, value] of Object.entries(biotechKB)) {
            if (query.includes(key)) { termResp = value; break; }
        }

        aiLine.textContent = `> System: ${termResp}`;
        term.appendChild(aiLine);
        term.scrollTop = term.scrollHeight;
    };

    const terminalInput = document.getElementById('terminal-input');
    if (terminalInput) {
        terminalInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') queryTerminal();
        });
    }
});
