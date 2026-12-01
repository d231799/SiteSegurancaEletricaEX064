document.addEventListener("DOMContentLoaded", () => {
    const body = document.body;

    /* ==========================================================================
       1. SIMULADOR DE SOBRECARGA NA TOMADA (CENA 3 - OPÇÃO A)
       ========================================================================== */
    const loadSlider = document.getElementById("load-slider");
    const deviceCount = document.getElementById("device-count");
    const ampDisplay = document.getElementById("amp-display");
    const connectedDevices = document.getElementById("connected-devices");
    const simStatus = document.getElementById("sim-status");
    const electricWavePath = document.getElementById("electric-wave-path");
    const waveBox = document.getElementById("wave-box");
    const simulatorCard = document.getElementById("simulator-card");

    const loadStages = {
        1: {
            count: "1 aparelho",
            amps: "2.0 A",
            devices: "Conectado: Carregador de Celular + Luminária LED",
            status: "SEGURO",
            color: "#10b981",
            waveColor: "#818cf8",
            speed: "2.5s",
            overload: false
        },
        2: {
            count: "2 aparelhos",
            amps: "8.5 A",
            devices: "Conectado: TV + Ventilador + Notebook",
            status: "NORMAL",
            color: "#818cf8",
            waveColor: "#818cf8",
            speed: "1.6s",
            overload: false
        },
        3: {
            count: "3 aparelhos",
            amps: "16.0 A",
            devices: "Conectado: + Cafeteira Elétrica (Limite da tomada de 10A excedido!)",
            status: "ATENÇÃO",
            color: "#f59e0b",
            waveColor: "#f59e0b",
            speed: "0.9s",
            overload: false
        },
        4: {
            count: "4 aparelhos",
            amps: "27.5 A",
            devices: "Conectado: + Micro-ondas (Fios superaquecendo por Efeito Joule!)",
            status: "SOBRECARGA",
            color: "#ef4444",
            waveColor: "#ef4444",
            speed: "0.45s",
            overload: true
        },
        5: {
            count: "5 aparelhos",
            amps: "38.0 A",
            devices: "Conectado: + AirFryer + Aquecedor (RISCO IMINENTE DE INCÊNDIO!)",
            status: "PERIGO CRÍTICO",
            color: "#ef4444",
            waveColor: "#ef4444",
            speed: "0.22s",
            overload: true
        }
    };

    loadSlider.addEventListener("input", (e) => {
        const level = parseInt(e.target.value);
        const stage = loadStages[level];

        deviceCount.textContent = stage.count;
        ampDisplay.textContent = stage.amps;
        ampDisplay.style.color = stage.color;
        connectedDevices.textContent = stage.devices;

        simStatus.textContent = stage.status;
        simStatus.style.color = stage.color;
        simStatus.style.borderColor = stage.color;
        simStatus.style.background = `${stage.color}22`;

        electricWavePath.setAttribute("stroke", stage.waveColor);
        document.documentElement.style.setProperty("--wave-speed", stage.speed);

        if (stage.overload) {
            simulatorCard.classList.add("overload-danger");
            waveBox.classList.add("vibrate");
            waveBox.style.borderColor = "var(--accent-red)";
        } else {
            simulatorCard.classList.remove("overload-danger");
            waveBox.classList.remove("vibrate");
            waveBox.style.borderColor = "var(--glass-border)";
        }
    });

    /* ==========================================================================
       2. SCROLL-LOCK E MINIGAME DO DISJUNTOR DR (CENA 8)
       ========================================================================== */
    const btnPower = document.getElementById("btn-power");
    const btnDr = document.getElementById("btn-dr");
    const ampMeterValue = document.getElementById("amp-meter-value");
    const breakerImgContainer = document.getElementById("breaker-img-container");
    const sparkWaves = document.getElementById("spark-waves");
    const minigameSection = document.getElementById("minigame-section");
    const minigameControlCard = document.getElementById("minigame-control-card");

    let isCircuitOverloaded = false;
    let isDrTripped = false;
    let hasCompletedChallenge = false;

    const lockScrollObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !hasCompletedChallenge) {
                minigameSection.scrollIntoView({ behavior: "smooth", block: "center" });
                setTimeout(() => {
                    if (!hasCompletedChallenge) {
                        body.classList.add("scroll-locked");
                    }
                }, 400);
            }
        });
    }, { root: null, threshold: 0.5 });

    lockScrollObserver.observe(minigameSection);

    btnPower.addEventListener("click", () => {
        if (!isCircuitOverloaded) {
            isCircuitOverloaded = true;
            btnPower.textContent = "Desligar Aparelhos";
            btnPower.classList.add("active-btn");

            breakerImgContainer.parentElement.classList.add("vibrate");
            minigameControlCard.classList.add("overload-danger");
            sparkWaves.style.display = "block";

            ampMeterValue.textContent = "52 A";
            ampMeterValue.style.color = "var(--accent-red)";

            btnDr.removeAttribute("disabled");
        } else {
            resetMinigame();
        }
    });

    btnDr.addEventListener("click", () => {
        if (isCircuitOverloaded && !isDrTripped) {
            isDrTripped = true;

            // Desloca a imagem dupla para a metade direita (disjuntor desarmado / seguro)
            breakerImgContainer.classList.add("focus-right");

            breakerImgContainer.parentElement.classList.remove("vibrate");
            minigameControlCard.classList.remove("overload-danger");
            sparkWaves.style.display = "none";

            ampMeterValue.textContent = "00 A";
            ampMeterValue.classList.add("unlocked-state");

            btnDr.textContent = "DR Desarmado ✔";
            btnDr.disabled = true;
            btnPower.disabled = true;

            completeChallenge();
        }
    });

    function resetMinigame() {
        isCircuitOverloaded = false;
        isDrTripped = false;

        btnPower.textContent = "Ligar Chuveiro + Aquecedor";
        btnPower.classList.remove("active-btn");

        breakerImgContainer.parentElement.classList.remove("vibrate");
        breakerImgContainer.classList.remove("focus-right");
        minigameControlCard.classList.remove("overload-danger");
        sparkWaves.style.display = "none";

        ampMeterValue.textContent = "00 A";
        ampMeterValue.style.color = "#475569";

        btnDr.setAttribute("disabled", "true");
    }

    function completeChallenge() {
        hasCompletedChallenge = true;
        body.classList.remove("scroll-locked");
        lockScrollObserver.unobserve(minigameSection);

        const instruction = document.querySelector(".instruction-text");
        instruction.innerHTML = "<span style='color: var(--accent-green); font-weight: bold;'>✔ Disjuntor DR atuou em milissegundos e cortou a fuga de corrente! Scroll liberado.</span>";
    }
});