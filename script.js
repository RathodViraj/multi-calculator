const workspace = document.getElementById("workspace");
const addBtn = document.getElementById("addCalc");
const clearBtn = document.getElementById("clearAll");
const modal = document.getElementById("confirmModal");
const confirmYes = document.getElementById("confirmYes");
const confirmNo = document.getElementById("confirmNo");
const themeToggle = document.getElementById("themeToggle");
const pagination = document.getElementById("pagination");
const mobileAdd = document.getElementById("mobileAdd");
const graphToggleBtn = document.getElementById("graphToggle");
const graphSidebar = document.getElementById("graphSidebar");

let zCounter = 1;
let calcCounter = 1;

function createCalculator(duplicate = null) {

    const calc = document.createElement("div");
    calc.className = duplicate ? duplicate.className : "calculator theme1";
    calc.style.zIndex = zCounter++;
    calc.dataset.themeIndex = duplicate ? duplicate.dataset.themeIndex || 1 : 1;

    if(window.innerWidth > 768){
        calc.style.top = Math.random()*300 + "px";
        calc.style.left = Math.random()*400 + "px";
    } else {
        calc.style.top = "";
        calc.style.left = "";
    }

    const calcName = duplicate ? duplicate.querySelector(".calc-name").textContent : `Calculator ${calcCounter++}`;

    calc.innerHTML = `
        <div class="resize-handle n"></div>
        <div class="resize-handle s"></div>
        <div class="resize-handle e"></div>
        <div class="resize-handle w"></div>
        <div class="resize-handle nw"></div>
        <div class="resize-handle ne"></div>
        <div class="resize-handle sw"></div>
        <div class="resize-handle se"></div>
        <div class="calc-header">
            <span class="menu-btn">☰</span>
            <span class="calc-name">${calcName}</span>
            <div class="calc-menu">
                <div class="menu-main">
                    <button data-action="layout">Change Layout ▶</button>
                    <button data-action="move">Move</button>
                    <button data-action="duplicate">Duplicate</button>
                    <button data-action="delete">Delete</button>
                </div>
                <div class="menu-layout" style="display:none;">
                    <button data-action="back">◀ Back</button>
                    <button data-theme="1">Dark</button>
                    <button data-theme="2">Light</button>
                    <button data-theme="3">Blue</button>
                    <button data-theme="4">Gold</button>
                    <button data-theme="5">Gradient</button>
                </div>
            </div>
        </div>
        <div class="calculator-content">
            <div class="screen">
                <div class="equation"></div>
                <div class="result">0</div>
            </div>
            <div class="control-row">
                <button class="backspace-btn" title="Backspace">⌫</button>
                <button class="history-btn" title="History">📜</button>
                <button class="scientific-btn" title="Scientific">🔬</button>
                <button class="graph-btn" title="Graph">📈</button>
            </div>
            <div class="history-panel">
                <div class="history-list"></div>
                <button class="clear-history">Clear History</button>
            </div>
            <div class="buttons">
                <button>7</button><button>8</button><button>9</button><button>/</button>
                <button>4</button><button>5</button><button>6</button><button>*</button>
                <button>1</button><button>2</button><button>3</button><button>-</button>
                <button>0</button><button>.</button><button>=</button><button>+</button>
                <button>C</button><button>(</button><button>)</button><button>%</button>
            </div>
        </div>
    `;

    calc.history = duplicate ? [...(duplicate.history || [])] : [];
    calc.isScientific = false;

    enableDrag(calc);
    enableFocus(calc);
    enableButtons(calc);
    enableMenu(calc);
    enableHistory(calc);
    enableScientific(calc);
    enableFontScaling(calc);
    enableEditableName(calc);
    enableBackspace(calc);
    enableResize(calc);
    enableGraph(calc);

    workspace.appendChild(calc);
    updatePagination();
}

function enableFontScaling(calc) {
    const screen = calc.querySelector(".screen");
    const buttonsContainer = calc.querySelector(".buttons");
    
    const baseWidth = 320;
    const baseScreenFont = 24;
    const baseButtonFont = 20;
    const minScreenFont = 14;
    const minButtonFont = 10;
    
    function updateFontSize() {
        const scale = Math.max(0.5, calc.offsetWidth / baseWidth);
        const screenFont = Math.max(minScreenFont, baseScreenFont * scale);
        const buttonFont = Math.max(minButtonFont, baseButtonFont * scale);
        
        screen.style.fontSize = screenFont + "px";
        buttonsContainer.querySelectorAll("button").forEach(btn => {
            if(buttonsContainer.classList.contains("scientific")) {
                btn.style.fontSize = Math.max(8, 11 * scale) + "px";
            } else {
                btn.style.fontSize = buttonFont + "px";
            }
        });
    }
    
    const observer = new ResizeObserver(updateFontSize);
    observer.observe(calc);
    updateFontSize();
}

function enableDrag(calc){

    if(window.innerWidth <= 768) return; 

    const header = calc.querySelector(".calc-header");

    let isDragging = false;
    let offsetX = 0;
    let offsetY = 0;

    header.addEventListener("dblclick", () => {
        calc.moveEnabled = !calc.moveEnabled;
        header.style.background = calc.moveEnabled ? "#666" : "";
    });

    header.addEventListener("mousedown", (e) => {
        if (!calc.moveEnabled) return;
        if (e.target.classList.contains("menu-btn")) return;

        isDragging = true;
        offsetX = e.clientX - calc.offsetLeft;
        offsetY = e.clientY - calc.offsetTop;

        calc.style.zIndex = zCounter++;

        document.addEventListener("mousemove", dragMove);
        document.addEventListener("mouseup", stopDrag);
    });

    function dragMove(e) {
        if (!isDragging) return;

        calc.style.left = e.clientX - offsetX + "px";
        calc.style.top = e.clientY - offsetY + "px";
    }

    function stopDrag() {
        isDragging = false;
        document.removeEventListener("mousemove", dragMove);
        document.removeEventListener("mouseup", stopDrag);
    }
}

function enableResize(calc) {
    if(window.innerWidth <= 768) return;
    
    const handles = calc.querySelectorAll(".resize-handle");
    const minWidth = 220;
    const minHeight = 300;
    
    handles.forEach(handle => {
        handle.addEventListener("mousedown", (e) => {
            e.preventDefault();
            e.stopPropagation();
            
            const direction = handle.className.split(" ")[1]; 
            const startX = e.clientX;
            const startY = e.clientY;
            const startWidth = calc.offsetWidth;
            const startHeight = calc.offsetHeight;
            const startLeft = calc.offsetLeft;
            const startTop = calc.offsetTop;
            
            calc.style.zIndex = zCounter++;
            
            function resize(e) {
                let newWidth = startWidth;
                let newHeight = startHeight;
                let newLeft = startLeft;
                let newTop = startTop;
                
                
                if(direction.includes("e")) {
                    newWidth = Math.max(minWidth, startWidth + (e.clientX - startX));
                }
                
                if(direction.includes("w")) {
                    const deltaX = e.clientX - startX;
                    newWidth = Math.max(minWidth, startWidth - deltaX);
                    if(newWidth > minWidth) {
                        newLeft = startLeft + deltaX;
                    }
                }
                
                if(direction.includes("s")) {
                    newHeight = Math.max(minHeight, startHeight + (e.clientY - startY));
                }
                
                if(direction.includes("n")) {
                    const deltaY = e.clientY - startY;
                    newHeight = Math.max(minHeight, startHeight - deltaY);
                    if(newHeight > minHeight) {
                        newTop = startTop + deltaY;
                    }
                }
                
                calc.style.width = newWidth + "px";
                calc.style.height = newHeight + "px";
                calc.style.left = newLeft + "px";
                calc.style.top = newTop + "px";
            }
            
            function stopResize() {
                document.removeEventListener("mousemove", resize);
                document.removeEventListener("mouseup", stopResize);
            }
            
            document.addEventListener("mousemove", resize);
            document.addEventListener("mouseup", stopResize);
        });
    });
}


function enableFocus(calc){
    calc.addEventListener("mousedown", ()=>{
        calc.style.zIndex = zCounter++;
    });
}

function enableButtons(calc){
    const buttonsContainer = calc.querySelector(".buttons");
    
    buttonsContainer.querySelectorAll("button").forEach(btn => {
        btn.addEventListener("click", () => {
            handleCalculatorInput(calc, btn.textContent);
        });
    });
    
    calc.addEventListener("click", () => {
        document.querySelectorAll(".calculator").forEach(c => c.classList.remove("keyboard-active"));
        calc.classList.add("keyboard-active");
    });
}

function enableMenu(calc) {
    const menuBtn = calc.querySelector(".menu-btn");
    const menu = calc.querySelector(".calc-menu");
    const header = calc.querySelector(".calc-header");
    const menuMain = calc.querySelector(".menu-main");
    const menuLayout = calc.querySelector(".menu-layout");
    
    menuBtn.addEventListener("click", (e) => {
        e.stopPropagation();

        document.querySelectorAll(".calc-menu.show").forEach(m => {
            if(m !== menu) {
                m.classList.remove("show");
                m.querySelector(".menu-main").style.display = "block";
                m.querySelector(".menu-layout").style.display = "none";
            }
        });
        menu.classList.toggle("show");

        menuMain.style.display = "block";
        menuLayout.style.display = "none";
    });
    
    document.addEventListener("click", () => {
        menu.classList.remove("show");
        menuMain.style.display = "block";
        menuLayout.style.display = "none";
    });
    
    const originalTheme = () => "calculator theme" + (calc.dataset.themeIndex || 1);
    
    menuLayout.querySelectorAll("button[data-theme]").forEach(btn => {
        btn.addEventListener("mouseenter", () => {
            calc.className = "calculator theme" + btn.dataset.theme;
        });
        btn.addEventListener("mouseleave", () => {
            calc.className = originalTheme();
        });

        btn.addEventListener("click", (e) => {
            e.stopPropagation();
            calc.dataset.themeIndex = btn.dataset.theme;
            calc.className = "calculator theme" + btn.dataset.theme;
            menu.classList.remove("show");
            menuMain.style.display = "block";
            menuLayout.style.display = "none";
        });
    });
    
    menu.addEventListener("click", (e) => {
        e.stopPropagation();
        const action = e.target.dataset.action;
        
        if(!action) return;
        
        switch(action) {
            case "layout":
                menuMain.style.display = "none";
                menuLayout.style.display = "block";
                break;
            case "back":
                menuMain.style.display = "block";
                menuLayout.style.display = "none";
                break;
            case "move":
                calc.moveEnabled = !calc.moveEnabled;
                header.style.background = calc.moveEnabled ? "#666" : "";
                menu.classList.remove("show");
                break;
            case "duplicate":
                createCalculator(calc);
                menu.classList.remove("show");
                break;
            case "delete":
                calc.remove();
                updatePagination();
                menu.classList.remove("show");
                break;
        }
    });
    
    calc.moveEnabled = false;
}

function enableEditableName(calc) {
    const nameEl = calc.querySelector(".calc-name");
    
    nameEl.addEventListener("dblclick", (e) => {
        e.stopPropagation();
        nameEl.contentEditable = true;
        nameEl.classList.add("editing");
        calc.classList.add("name-editing");
        nameEl.focus();
        
        const range = document.createRange();
        range.selectNodeContents(nameEl);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
    });
    
    nameEl.addEventListener("blur", () => {
        nameEl.contentEditable = false;
        nameEl.classList.remove("editing");
        calc.classList.remove("name-editing");
        // Ensure name is not empty
        if(!nameEl.textContent.trim()) {
            nameEl.textContent = "Calculator";
        }
    });
    
    nameEl.addEventListener("keydown", (e) => {
        e.stopPropagation();
        if(e.key === "Enter") {
            e.preventDefault();
            nameEl.blur();
        }
        if(e.key === "Escape") {
            nameEl.blur();
        }
    });
}

function enableBackspace(calc) {
    const backspaceBtn = calc.querySelector(".backspace-btn");
    
    backspaceBtn.addEventListener("click", () => {
        handleCalculatorInput(calc, "⌫");
    });
}

function enableHistory(calc) {
    const historyBtn = calc.querySelector(".history-btn");
    const historyPanel = calc.querySelector(".history-panel");
    const clearHistoryBtn = calc.querySelector(".clear-history");
    
    historyBtn.addEventListener("click", () => {
        historyPanel.classList.toggle("show");
    });
    
    clearHistoryBtn.addEventListener("click", () => {
        calc.history = [];
        updateHistoryPanel(calc);
    });
}

function updateHistoryPanel(calc) {
    const historyList = calc.querySelector(".history-list");
    historyList.innerHTML = calc.history.map(item => 
        `<div class="history-item">${item}</div>`
    ).join("");
}

function enableScientific(calc) {
    const scientificBtn = calc.querySelector(".scientific-btn");
    const buttonsContainer = calc.querySelector(".buttons");
    
    const basicButtons = `
        <button>7</button><button>8</button><button>9</button><button>/</button>
        <button>4</button><button>5</button><button>6</button><button>*</button>
        <button>1</button><button>2</button><button>3</button><button>-</button>
        <button>0</button><button>.</button><button>=</button><button>+</button>
        <button>C</button><button>(</button><button>)</button><button>%</button>
    `;
    
    const scientificButtons = `
        <button>sin</button><button>cos</button><button>tan</button><button>asin</button><button>acos</button><button>atan</button>
        <button>sinh</button><button>cosh</button><button>tanh</button><button>log</button><button>ln</button><button>exp</button>
        <button>√</button><button>∛</button><button>x²</button><button>x³</button><button>^</button><button>1/x</button>
        <button>π</button><button>e</button><button>!</button><button>|x|</button><button>±</button><button>mod</button>
        <button>7</button><button>8</button><button>9</button><button>/</button><button>(</button><button>⌫</button>
        <button>4</button><button>5</button><button>6</button><button>*</button><button>)</button><button>%</button>
        <button>1</button><button>2</button><button>3</button><button>-</button><button>00</button><button>C</button>
        <button>0</button><button>.</button><button>=</button><button>+</button><button>Ans</button><button>AC</button>
    `;
    
    scientificBtn.addEventListener("click", () => {
        calc.isScientific = !calc.isScientific;
        if(calc.isScientific) {
            buttonsContainer.classList.add("scientific");
            buttonsContainer.innerHTML = scientificButtons;
            scientificBtn.textContent = "🔢";
            scientificBtn.title = "Basic";
        } else {
            buttonsContainer.classList.remove("scientific");
            buttonsContainer.innerHTML = basicButtons;
            scientificBtn.textContent = "🔬";
            scientificBtn.title = "Scientific";
        }
        enableScientificButtons(calc);
        enableFontScaling(calc);
    });
}

function enableScientificButtons(calc) {
    const equation = calc.querySelector(".equation");
    const result = calc.querySelector(".result");
    const buttonsContainer = calc.querySelector(".buttons");
    
    buttonsContainer.querySelectorAll("button").forEach(btn => {
        btn.addEventListener("click", () => {
            handleCalculatorInput(calc, btn.textContent);
        });
    });
}

function enableGraph(calc) {
    const graphBtn = calc.querySelector(".graph-btn");
    
    graphBtn.addEventListener("click", () => {
        if(window.innerWidth > 768) {
            // Desktop: toggle sidebar
            toggleGraphSidebar();
        } else {
            // Mobile: scroll to graph page
            showMobileGraph();
        }
    });
}

/* ===== GRAPH SIDEBAR SYSTEM ===== */
let graphInitialized = false;
let graphEquations = [];
let graphIsDark = true;
let graphScale = 40;
let graphOffsetX = 0;
let graphOffsetY = 0;
const graphColors = ["#ff6384", "#36a2eb", "#ffce56", "#4bc0c0", "#9966ff", "#ff9f40", "#00e676", "#ff5252"];

function toggleGraphSidebar() {
    graphSidebar.classList.toggle("hidden");
    if(!graphSidebar.classList.contains("hidden")) {
        if(!graphInitialized) initGraph();
        setTimeout(resizeGraphCanvas, 50);
    }
}

function showMobileGraph() {
    let mobileGraphPage = document.getElementById("mobileGraphPage");
    if(!mobileGraphPage) {
        mobileGraphPage = document.createElement("div");
        mobileGraphPage.id = "mobileGraphPage";
        // Clone the graph panel for mobile
        mobileGraphPage.innerHTML = graphSidebar.querySelector(".graph-panel").outerHTML +
            graphSidebar.querySelector(".graph-confirm").outerHTML;
        workspace.appendChild(mobileGraphPage);
        initMobileGraph(mobileGraphPage);
    }
    mobileGraphPage.classList.add("show");
    updatePagination();
    // Scroll to the graph page
    setTimeout(() => {
        mobileGraphPage.scrollIntoView({ behavior: "smooth" });
    }, 100);
}

function initGraph() {
    graphInitialized = true;
    
    const panel = graphSidebar.querySelector(".graph-panel");
    const canvas = graphSidebar.querySelector(".graph-canvas");
    const ctx = canvas.getContext("2d");
    const eqList = graphSidebar.querySelector(".eq-list");
    const addBtn = graphSidebar.querySelector(".eq-add-btn");
    const closeBtn = graphSidebar.querySelector(".graph-close");
    const toggleEqBtn = graphSidebar.querySelector(".graph-toggle-eq");
    const eqPanel = graphSidebar.querySelector(".graph-equations");
    const clearBtn = graphSidebar.querySelector(".graph-clear-btn");
    const confirmBox = graphSidebar.querySelector(".graph-confirm");
    const confirmYesBtn = graphSidebar.querySelector(".graph-confirm-yes");
    const confirmNoBtn = graphSidebar.querySelector(".graph-confirm-no");
    const themeBtn = graphSidebar.querySelector(".graph-theme-toggle");
    const zoomInBtn = graphSidebar.querySelector(".graph-zoom-in");
    const zoomOutBtn = graphSidebar.querySelector(".graph-zoom-out");
    const resetBtn = graphSidebar.querySelector(".graph-reset");
    const coordsDisplay = graphSidebar.querySelector(".graph-coords");
    
    let isPanning = false;
    let panStartX, panStartY, panOffsetStartX, panOffsetStartY;
    
    window._graphCanvas = canvas;
    window._graphCtx = ctx;
    window._graphDrawFn = drawGraph;
    
    window.resizeGraphCanvas = function() {
        const wrap = graphSidebar.querySelector(".graph-canvas-wrap");
        if(!wrap) return;
        canvas.width = wrap.clientWidth;
        canvas.height = wrap.clientHeight;
        drawGraph();
    };
    
    function drawGraph() {
        const w = canvas.width;
        const h = canvas.height;
        if(w === 0 || h === 0) return;
        const centerX = w / 2 + graphOffsetX;
        const centerY = h / 2 + graphOffsetY;
        
        ctx.fillStyle = graphIsDark ? "#1a1a2e" : "#fafafa";
        ctx.fillRect(0, 0, w, h);
        
        ctx.strokeStyle = graphIsDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)";
        ctx.lineWidth = 1;
        const gridStep = graphScale;
        for(let px = centerX % gridStep; px < w; px += gridStep) {
            ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, h); ctx.stroke();
        }
        for(let py = centerY % gridStep; py < h; py += gridStep) {
            ctx.beginPath(); ctx.moveTo(0, py); ctx.lineTo(w, py); ctx.stroke();
        }
        
        ctx.strokeStyle = graphIsDark ? "rgba(255,255,255,0.4)" : "rgba(0,0,0,0.4)";
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(0, centerY); ctx.lineTo(w, centerY); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(centerX, 0); ctx.lineTo(centerX, h); ctx.stroke();
        
        ctx.fillStyle = graphIsDark ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.5)";
        ctx.font = "11px sans-serif";
        ctx.textAlign = "center";
        for(let px = centerX % gridStep; px < w; px += gridStep) {
            const val = Math.round((px - centerX) / graphScale * 100) / 100;
            if(val !== 0) ctx.fillText(val, px, centerY + 15);
        }
        ctx.textAlign = "right";
        for(let py = centerY % gridStep; py < h; py += gridStep) {
            const val = Math.round((centerY - py) / graphScale * 100) / 100;
            if(val !== 0) ctx.fillText(val, centerX - 8, py + 4);
        }
        ctx.fillText("0", centerX - 8, centerY + 15);
        
        graphEquations.forEach(eq => {
            if(!eq.expr.trim() || !eq.visible) return;
            ctx.strokeStyle = eq.color;
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            let started = false;
            for(let px = 0; px < w; px += 0.5) {
                const x = (px - centerX) / graphScale;
                const y = parseGraphExpression(eq.expr, x);
                const py = centerY - y * graphScale;
                if(isNaN(y) || !isFinite(y) || Math.abs(py) > 10000) { started = false; continue; }
                if(!started) { ctx.moveTo(px, py); started = true; }
                else ctx.lineTo(px, py);
            }
            ctx.stroke();
        });
    }
    
    function addEquation(exprText = "") {
        const idx = graphEquations.length;
        const color = graphColors[idx % graphColors.length];
        const eq = { expr: exprText, color, visible: true };
        graphEquations.push(eq);
        
        const eqItem = document.createElement("div");
        eqItem.className = "eq-item";
        eqItem.innerHTML = `
            <span class="eq-color" style="background:${color}"></span>
            <input type="text" class="eq-input" placeholder="e.g. x^2, sin(x), 2x+1" value="${exprText}" spellcheck="false">
            <button class="eq-toggle" title="Toggle visibility">👁</button>
            <button class="eq-remove" title="Remove">&times;</button>
        `;
        
        const input = eqItem.querySelector(".eq-input");
        const toggleBtn = eqItem.querySelector(".eq-toggle");
        const removeBtn = eqItem.querySelector(".eq-remove");
        
        input.addEventListener("input", () => { eq.expr = input.value; drawGraph(); });
        input.addEventListener("keydown", (e) => e.stopPropagation());
        input.addEventListener("focus", () => { document.querySelectorAll(".calculator").forEach(c => c.classList.remove("keyboard-active")); });
        
        toggleBtn.addEventListener("click", () => {
            eq.visible = !eq.visible;
            toggleBtn.textContent = eq.visible ? "👁" : "👁‍🗨";
            eqItem.classList.toggle("eq-hidden", !eq.visible);
            drawGraph();
        });
        
        removeBtn.addEventListener("click", () => {
            const i = graphEquations.indexOf(eq);
            if(i > -1) graphEquations.splice(i, 1);
            eqItem.remove();
            drawGraph();
        });
        
        eqList.appendChild(eqItem);
        input.focus();
        drawGraph();
    }
    
    addBtn.addEventListener("click", () => addEquation());
    closeBtn.addEventListener("click", () => graphSidebar.classList.add("hidden"));
    
    toggleEqBtn.addEventListener("click", () => {
        const isVisible = eqPanel.style.display !== "none";
        eqPanel.style.display = isVisible ? "none" : "";
        toggleEqBtn.textContent = isVisible ? "Show Equations" : "Hide Equations";
    });
    
    clearBtn.addEventListener("click", () => confirmBox.classList.remove("hidden"));
    confirmYesBtn.addEventListener("click", () => {
        graphEquations = [];
        eqList.innerHTML = "";
        confirmBox.classList.add("hidden");
        drawGraph();
    });
    confirmNoBtn.addEventListener("click", () => confirmBox.classList.add("hidden"));
    
    themeBtn.addEventListener("click", () => {
        graphIsDark = !graphIsDark;
        panel.classList.toggle("graph-light", !graphIsDark);
        drawGraph();
    });
    
    zoomInBtn.addEventListener("click", () => { graphScale = Math.min(200, graphScale * 1.3); drawGraph(); });
    zoomOutBtn.addEventListener("click", () => { graphScale = Math.max(5, graphScale / 1.3); drawGraph(); });
    resetBtn.addEventListener("click", () => { graphScale = 40; graphOffsetX = 0; graphOffsetY = 0; drawGraph(); });
    
    canvas.addEventListener("wheel", (e) => {
        e.preventDefault();
        graphScale = e.deltaY < 0 ? Math.min(200, graphScale * 1.1) : Math.max(5, graphScale / 1.1);
        drawGraph();
    });
    
    canvas.addEventListener("mousedown", (e) => {
        isPanning = true;
        panStartX = e.clientX; panStartY = e.clientY;
        panOffsetStartX = graphOffsetX; panOffsetStartY = graphOffsetY;
        canvas.style.cursor = "grabbing";
    });
    
    canvas.addEventListener("mousemove", (e) => {
        const rect = canvas.getBoundingClientRect();
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        const cX = canvas.width / 2 + graphOffsetX;
        const cY = canvas.height / 2 + graphOffsetY;
        coordsDisplay.textContent = `x: ${((px - cX) / graphScale).toFixed(2)}, y: ${((cY - py) / graphScale).toFixed(2)}`;
        if(!isPanning) return;
        graphOffsetX = panOffsetStartX + (e.clientX - panStartX);
        graphOffsetY = panOffsetStartY + (e.clientY - panStartY);
        drawGraph();
    });
    
    document.addEventListener("mouseup", () => { isPanning = false; canvas.style.cursor = "crosshair"; });
    
    canvas.addEventListener("touchstart", (e) => {
        if(e.touches.length === 1) {
            isPanning = true;
            panStartX = e.touches[0].clientX; panStartY = e.touches[0].clientY;
            panOffsetStartX = graphOffsetX; panOffsetStartY = graphOffsetY;
        }
    });
    canvas.addEventListener("touchmove", (e) => {
        if(!isPanning || e.touches.length !== 1) return;
        e.preventDefault();
        graphOffsetX = panOffsetStartX + (e.touches[0].clientX - panStartX);
        graphOffsetY = panOffsetStartY + (e.touches[0].clientY - panStartY);
        drawGraph();
    });
    canvas.addEventListener("touchend", () => { isPanning = false; });
    
    window.addEventListener("resize", () => { if(!graphSidebar.classList.contains("hidden")) resizeGraphCanvas(); });
    addEquation();
}

function initMobileGraph(container) {
    const panel = container.querySelector(".graph-panel");
    const canvas = container.querySelector(".graph-canvas");
    const ctx = canvas.getContext("2d");
    const eqList = container.querySelector(".eq-list");
    const addBtn = container.querySelector(".eq-add-btn");
    const toggleEqBtn = container.querySelector(".graph-toggle-eq");
    const eqPanel = container.querySelector(".graph-equations");
    const clearBtn = container.querySelector(".graph-clear-btn");
    const confirmBox = container.querySelector(".graph-confirm");
    const confirmYesBtn = container.querySelector(".graph-confirm-yes");
    const confirmNoBtn = container.querySelector(".graph-confirm-no");
    const themeBtn = container.querySelector(".graph-theme-toggle");
    const zoomInBtn = container.querySelector(".graph-zoom-in");
    const zoomOutBtn = container.querySelector(".graph-zoom-out");
    const resetBtn = container.querySelector(".graph-reset");
    const coordsDisplay = container.querySelector(".graph-coords");
    
    let mobileEquations = [];
    let mIsDark = true;
    let mScale = 40, mOffX = 0, mOffY = 0;
    let isPanning = false, panSX, panSY, panOSX, panOSY;
    
    function resizeCanvas() {
        const wrap = container.querySelector(".graph-canvas-wrap");
        if(!wrap) return;
        canvas.width = wrap.clientWidth;
        canvas.height = wrap.clientHeight;
        drawGraph();
    }
    
    function drawGraph() {
        const w = canvas.width, h = canvas.height;
        if(w === 0 || h === 0) return;
        const cX = w / 2 + mOffX, cY = h / 2 + mOffY;
        
        ctx.fillStyle = mIsDark ? "#1a1a2e" : "#fafafa";
        ctx.fillRect(0, 0, w, h);
        
        ctx.strokeStyle = mIsDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)";
        ctx.lineWidth = 1;
        for(let px = cX % mScale; px < w; px += mScale) { ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, h); ctx.stroke(); }
        for(let py = cY % mScale; py < h; py += mScale) { ctx.beginPath(); ctx.moveTo(0, py); ctx.lineTo(w, py); ctx.stroke(); }
        
        ctx.strokeStyle = mIsDark ? "rgba(255,255,255,0.4)" : "rgba(0,0,0,0.4)";
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(0, cY); ctx.lineTo(w, cY); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cX, 0); ctx.lineTo(cX, h); ctx.stroke();
        
        ctx.fillStyle = mIsDark ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.5)";
        ctx.font = "11px sans-serif";
        ctx.textAlign = "center";
        for(let px = cX % mScale; px < w; px += mScale) { const v = Math.round((px - cX) / mScale * 100) / 100; if(v !== 0) ctx.fillText(v, px, cY + 15); }
        ctx.textAlign = "right";
        for(let py = cY % mScale; py < h; py += mScale) { const v = Math.round((cY - py) / mScale * 100) / 100; if(v !== 0) ctx.fillText(v, cX - 8, py + 4); }
        ctx.fillText("0", cX - 8, cY + 15);
        
        mobileEquations.forEach(eq => {
            if(!eq.expr.trim() || !eq.visible) return;
            ctx.strokeStyle = eq.color; ctx.lineWidth = 2.5; ctx.beginPath();
            let started = false;
            for(let px = 0; px < w; px += 0.5) {
                const x = (px - cX) / mScale, y = parseGraphExpression(eq.expr, x);
                const py = cY - y * mScale;
                if(isNaN(y) || !isFinite(y) || Math.abs(py) > 10000) { started = false; continue; }
                if(!started) { ctx.moveTo(px, py); started = true; } else ctx.lineTo(px, py);
            }
            ctx.stroke();
        });
    }
    
    function addEquation(exprText = "") {
        const idx = mobileEquations.length;
        const color = graphColors[idx % graphColors.length];
        const eq = { expr: exprText, color, visible: true };
        mobileEquations.push(eq);
        const eqItem = document.createElement("div");
        eqItem.className = "eq-item";
        eqItem.innerHTML = `<span class="eq-color" style="background:${color}"></span><input type="text" class="eq-input" placeholder="e.g. x^2, sin(x)" value="${exprText}" spellcheck="false"><button class="eq-toggle">👁</button><button class="eq-remove">&times;</button>`;
        const input = eqItem.querySelector(".eq-input");
        input.addEventListener("input", () => { eq.expr = input.value; drawGraph(); });
        input.addEventListener("keydown", (e) => e.stopPropagation());
        input.addEventListener("focus", () => { document.querySelectorAll(".calculator").forEach(c => c.classList.remove("keyboard-active")); });
        eqItem.querySelector(".eq-toggle").addEventListener("click", function() {
            eq.visible = !eq.visible; this.textContent = eq.visible ? "👁" : "👁‍🗨";
            eqItem.classList.toggle("eq-hidden", !eq.visible); drawGraph();
        });
        eqItem.querySelector(".eq-remove").addEventListener("click", () => {
            const i = mobileEquations.indexOf(eq); if(i > -1) mobileEquations.splice(i, 1);
            eqItem.remove(); drawGraph();
        });
        eqList.appendChild(eqItem); input.focus(); drawGraph();
    }
    
    addBtn.addEventListener("click", () => addEquation());
    toggleEqBtn.addEventListener("click", () => {
        const v = eqPanel.style.display !== "none";
        eqPanel.style.display = v ? "none" : "";
        toggleEqBtn.textContent = v ? "Show Equations" : "Hide Equations";
    });
    clearBtn.addEventListener("click", () => confirmBox.classList.remove("hidden"));
    confirmYesBtn.addEventListener("click", () => { mobileEquations = []; eqList.innerHTML = ""; confirmBox.classList.add("hidden"); drawGraph(); });
    confirmNoBtn.addEventListener("click", () => confirmBox.classList.add("hidden"));
    themeBtn.addEventListener("click", () => { mIsDark = !mIsDark; panel.classList.toggle("graph-light", !mIsDark); drawGraph(); });
    zoomInBtn.addEventListener("click", () => { mScale = Math.min(200, mScale * 1.3); drawGraph(); });
    zoomOutBtn.addEventListener("click", () => { mScale = Math.max(5, mScale / 1.3); drawGraph(); });
    resetBtn.addEventListener("click", () => { mScale = 40; mOffX = 0; mOffY = 0; drawGraph(); });
    canvas.addEventListener("wheel", (e) => { e.preventDefault(); mScale = e.deltaY < 0 ? Math.min(200, mScale * 1.1) : Math.max(5, mScale / 1.1); drawGraph(); });
    canvas.addEventListener("touchstart", (e) => { if(e.touches.length === 1) { isPanning = true; panSX = e.touches[0].clientX; panSY = e.touches[0].clientY; panOSX = mOffX; panOSY = mOffY; } });
    canvas.addEventListener("touchmove", (e) => { if(!isPanning || e.touches.length !== 1) return; e.preventDefault(); mOffX = panOSX + (e.touches[0].clientX - panSX); mOffY = panOSY + (e.touches[0].clientY - panSY); drawGraph(); });
    canvas.addEventListener("touchend", () => { isPanning = false; });
    
    window.addEventListener("resize", resizeCanvas);
    setTimeout(resizeCanvas, 100);
    addEquation();
}

function parseGraphExpression(expr, x) {
    try {
        let parsed = expr
            .replace(/\bsin\b/g, "Math.sin")
            .replace(/\bcos\b/g, "Math.cos")
            .replace(/\btan\b/g, "Math.tan")
            .replace(/\basin\b/g, "Math.asin")
            .replace(/\bacos\b/g, "Math.acos")
            .replace(/\batan\b/g, "Math.atan")
            .replace(/\bsinh\b/g, "Math.sinh")
            .replace(/\bcosh\b/g, "Math.cosh")
            .replace(/\btanh\b/g, "Math.tanh")
            .replace(/\blog\b/g, "Math.log10")
            .replace(/\bln\b/g, "Math.log")
            .replace(/\bsqrt\b/g, "Math.sqrt")
            .replace(/\bcbrt\b/g, "Math.cbrt")
            .replace(/\babs\b/g, "Math.abs")
            .replace(/\bexp\b/g, "Math.exp")
            .replace(/\bpi\b/gi, "Math.PI")
            .replace(/π/g, "Math.PI")
            .replace(/(?<![a-zA-Z])e(?![a-zA-Z])/g, "Math.E")
            .replace(/\^/g, "**")
            .replace(/(\d)(x)/g, "$1*x")
            .replace(/(x)(\d)/g, "x*$2")
            .replace(/\)(x)/g, ")*x")
            .replace(/(x)\(/g, "x*(");
        return new Function("x", `return ${parsed}`)(x);
    } catch {
        return NaN;
    }
}

function handleCalculatorInput(calc, val) {
    const equation = calc.querySelector(".equation");
    const result = calc.querySelector(".result");
    let currentVal = result.textContent;
    
    const functionKeys = ["sin", "cos", "tan", "asin", "acos", "atan", "sinh", "cosh", "tanh", "log", "ln", "√", "∛", "exp", "|x|"];
    
    if(val === "=" || val === "Enter") {
        try {
            let expr = currentVal
                .replace(/asin/g, "Math.asin")
                .replace(/acos/g, "Math.acos")
                .replace(/atan/g, "Math.atan")
                .replace(/sinh/g, "Math.sinh")
                .replace(/cosh/g, "Math.cosh")
                .replace(/tanh/g, "Math.tanh")
                .replace(/sin/g, "Math.sin")
                .replace(/cos/g, "Math.cos")
                .replace(/tan/g, "Math.tan")
                .replace(/log/g, "Math.log10")
                .replace(/ln/g, "Math.log")
                .replace(/exp/g, "Math.exp")
                .replace(/√/g, "Math.sqrt")
                .replace(/∛/g, "Math.cbrt")
                .replace(/π/g, "Math.PI")
                .replace(/(?<![a-zA-Z])e(?![a-zA-Z])/g, "Math.E")
                .replace(/\^/g, "**")
                .replace(/mod/g, "%")
                .replace(/\|x\|/g, "Math.abs");
            
            expr = expr.replace(/1\/x/g, "1/");
            
            expr = expr.replace(/(\d+)!/g, (match, num) => {
                let f = 1;
                for(let i = 2; i <= parseInt(num); i++) f *= i;
                return f;
            });
            
            const answer = eval(expr);
            const roundedAnswer = Math.round(answer * 1e10) / 1e10;
            equation.textContent = currentVal + " =";
            result.textContent = roundedAnswer;
            calc.history.push(currentVal + " = " + roundedAnswer);
            calc.lastAnswer = roundedAnswer;
            updateHistoryPanel(calc);
        } catch {
            result.textContent = "Error";
        }
    } else if(val === "C") {
        result.textContent = "0";
    } else if(val === "AC") {
        equation.textContent = "";
        result.textContent = "0";
    } else if(val === "⌫" || val === "Backspace") {
        if(currentVal.length > 1) {
            result.textContent = currentVal.slice(0, -1);
        } else {
            result.textContent = "0";
        }
    } else if(val === "±") {
        if(currentVal !== "0" && currentVal !== "Error") {
            if(currentVal.startsWith("-")) {
                result.textContent = currentVal.slice(1);
            } else {
                result.textContent = "-" + currentVal;
            }
        }
    } else if(val === "Ans") {
        if(calc.lastAnswer !== undefined) {
            if(currentVal === "0" || currentVal === "Error") {
                result.textContent = calc.lastAnswer;
            } else {
                result.textContent += calc.lastAnswer;
            }
        }
    } else if(val === "x²") {
        result.textContent = currentVal === "0" ? "0" : currentVal + "^2";
    } else if(val === "x³") {
        result.textContent = currentVal === "0" ? "0" : currentVal + "^3";
    } else if(val === "1/x") {
        if(currentVal === "0" || currentVal === "Error") {
            result.textContent = "1/";
        } else {
            result.textContent = "1/(" + currentVal + ")";
        }
    } else if(functionKeys.includes(val)) {
        if(currentVal === "0" || currentVal === "Error") {
            result.textContent = val + "(";
        } else {
            result.textContent += val + "(";
        }
    } else {
        if(currentVal === "0" || currentVal === "Error") {
            result.textContent = val;
        } else {
            result.textContent += val;
        }
    }
}

function updatePagination() {
    const calculators = workspace.querySelectorAll(".calculator");
    pagination.innerHTML = "";
    
    calculators.forEach((calc, index) => {
        const dot = document.createElement("span");
        dot.className = "dot" + (index === 0 ? " active" : "");
        dot.addEventListener("click", () => {
            calc.scrollIntoView({ behavior: "smooth" });
        });
        pagination.appendChild(dot);
    });
    
    workspace.addEventListener("scroll", () => {
        const scrollLeft = workspace.scrollLeft;
        const calcWidth = workspace.offsetWidth;
        const activeIndex = Math.round(scrollLeft / calcWidth);
        pagination.querySelectorAll(".dot").forEach((dot, index) => {
            dot.classList.toggle("active", index === activeIndex);
        });
    });
}

themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("light-mode");
});

clearBtn.addEventListener("click", ()=> modal.classList.remove("hidden"));
confirmYes.addEventListener("click", ()=>{
    workspace.innerHTML="";
    modal.classList.add("hidden");
    updatePagination();
});
confirmNo.addEventListener("click", ()=> modal.classList.add("hidden"));

addBtn.addEventListener("click", () => createCalculator());
mobileAdd.addEventListener("click", () => createCalculator());

// Mobile graph toggle button in header
graphToggleBtn.addEventListener("click", () => {
    showMobileGraph();
});

document.addEventListener("keydown", e => {
    if(document.querySelector(".calculator.name-editing")) return;
    // Skip if typing in graph equation input
    if(document.activeElement && document.activeElement.classList.contains("eq-input")) return;
    
    if(e.ctrlKey && e.shiftKey && e.key === "N"){
        createCalculator();
        return;
    }
    if(e.ctrlKey && e.shiftKey && e.key === "D"){
        modal.classList.remove("hidden");
        return;
    }
    
    const activeCalc = document.querySelector(".calculator.keyboard-active") || document.querySelector(".calculator");
    if(!activeCalc) return;
    
    const keyMap = {
        "0": "0", "1": "1", "2": "2", "3": "3", "4": "4",
        "5": "5", "6": "6", "7": "7", "8": "8", "9": "9",
        ".": ".", "+": "+", "-": "-", "*": "*", "/": "/",
        "(": "(", ")": ")", "%": "%", "^": "^",
        "Enter": "=", "=": "=",
        "Backspace": "⌫",
        "Escape": "C",
        "Delete": "AC"
    };
    
    if(keyMap[e.key]) {
        e.preventDefault();
        handleCalculatorInput(activeCalc, keyMap[e.key]);
    }
    
    const letterFunctions = {
        "s": "sin(", "c": "cos(", "t": "tan(",
        "l": "log(", "n": "ln(", "p": "π", "e": "e"
    };
    
    if(e.altKey && letterFunctions[e.key.toLowerCase()]) {
        e.preventDefault();
        const result = activeCalc.querySelector(".result");
        if(result.textContent === "0" || result.textContent === "Error") {
            result.textContent = letterFunctions[e.key.toLowerCase()];
        } else {
            result.textContent += letterFunctions[e.key.toLowerCase()];
        }
    }
});

createCalculator();