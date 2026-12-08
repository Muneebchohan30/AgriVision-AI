const API_URL = "http://127.0.0.1:8000/predict";

const imageInput = document.getElementById("imageInput");
const dropZone = document.getElementById("dropZone");
const previewBox = document.getElementById("previewBox");
const previewImage = document.getElementById("previewImage");
const fileName = document.getElementById("fileName");
const analyzeBtn = document.getElementById("analyzeBtn");
const statusMessage = document.getElementById("statusMessage");
const emptyResult = document.getElementById("emptyResult");
const resultContent = document.getElementById("resultContent");

let selectedFile = null;

imageInput.addEventListener("change", () => {
    const file = imageInput.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
        statusMessage.textContent = "Please select a valid image.";
        return;
    }

    selectedFile = file;
    previewImage.src = URL.createObjectURL(file);
    fileName.textContent = file.name;
    dropZone.hidden = true;
    previewBox.hidden = false;
    analyzeBtn.disabled = false;
    statusMessage.textContent = "Image ready for analysis.";
});

document.getElementById("changeImage").addEventListener("click", () => {
    imageInput.click();
});

analyzeBtn.addEventListener("click", async () => {
    if (!selectedFile) return;

    analyzeBtn.disabled = true;
    analyzeBtn.textContent = "Analyzing...";
    statusMessage.textContent = "AI is analyzing your plant image. Please wait.";

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            body: formData
        });

        if (!response.ok) {
            throw new Error("Prediction failed. Please try again.");
        }

        const data = await response.json();

        document.getElementById("diseaseName").textContent =
            formatDiseaseName(data.disease);

        const confidence = Number(data.confidence);
        document.getElementById("confidenceText").textContent =
            confidence.toFixed(2) + "%";

        document.getElementById("confidenceBar").style.width =
            Math.min(100, Math.max(0, confidence)) + "%";

        const healthy = data.disease.toLowerCase().includes("healthy");

        document.getElementById("resultStatus").textContent =
            healthy ? "HEALTHY LEAF DETECTED" : "POSSIBLE DISEASE DETECTED";

        document.getElementById("resultNote").textContent = healthy
            ? "The AI model classified this leaf as healthy. Continue regular plant care."
            : "The AI model detected a possible plant disease. Consult an agricultural expert for confirmation.";

        const guidanceBox = document.getElementById("guidanceBox");

        const diseaseKey = data.disease.toLowerCase();
        let guidanceTitle = "Plant Care Recommendations";
        let guidance = [];

        if (diseaseKey.includes("healthy")) {
            guidanceTitle = "Keep Your Plant Healthy";
            guidance = [
                "Continue regular plant health monitoring.",
                "Water the plant near its roots.",
                "Keep the growing area clean.",
                "Use balanced fertilizer when needed."
            ];
        } else if (diseaseKey.includes("potato") && diseaseKey.includes("early_blight")) {
            guidanceTitle = "Potato Early Blight - Prevention Tips";
            guidance = [
                "Remove and safely dispose of infected leaves.",
                "Avoid watering leaves directly.",
                "Keep enough space between plants for airflow.",
                "Rotate crops to reduce disease buildup.",
                "Ask an agricultural expert about suitable treatments."
            ];
        } else {
            guidanceTitle = "General Disease Prevention Tips";
            guidance = [
                "Remove badly infected plant parts where appropriate.",
                "Avoid excessive watering.",
                "Maintain good spacing between plants.",
                "Clean gardening tools regularly.",
                "Consult an agricultural expert for suitable treatment."
            ];
        }

        guidanceBox.innerHTML = "";
        const heading = document.createElement("h3");
        heading.textContent = guidanceTitle;
        guidanceBox.appendChild(heading);

        const tipList = document.createElement("ul");
        guidance.forEach(tip => {
            const item = document.createElement("li");
            item.textContent = tip;
            tipList.appendChild(item);
        });
        guidanceBox.appendChild(tipList);

        emptyResult.hidden = true;
        resultContent.hidden = false;
        statusMessage.textContent = "Analysis completed successfully.";

    } catch (error) {
        statusMessage.textContent =
            "Could not connect to AI server. Make sure the backend is running.";
        alert(error.message);
    } finally {
        analyzeBtn.disabled = false;
        analyzeBtn.textContent = "Analyze Plant →";
    }
});

function formatDiseaseName(name) {
    return name.replaceAll("___", " - ").replaceAll("_", " ");
}

function resetPage() {
    selectedFile = null;
    imageInput.value = "";
    previewImage.src = "";
    previewBox.hidden = true;
    dropZone.hidden = false;
    emptyResult.hidden = false;
    resultContent.hidden = true;
    analyzeBtn.disabled = true;
    analyzeBtn.textContent = "Analyze Plant →";
    statusMessage.textContent = "Upload an image to begin analysis.";
}

document.getElementById("resetBtn").addEventListener("click", resetPage);

console.log("AgriVision AI website is ready!");



// Premium AgriVision AI PDF Report
document.getElementById("downloadReportBtn").addEventListener("click", () => {

    const reportWindow = window.open("", "_blank");

    if (!reportWindow) {
        alert("Please allow pop-ups to generate your report.");
        return;
    }

    const disease = document.getElementById("diseaseName").textContent;
    const confidence = document.getElementById("confidenceText").textContent;
    const status = document.getElementById("resultStatus").textContent;
    const guidanceTitle = document.querySelector("#guidanceBox h3")?.textContent || "Plant Care Recommendations";

    const tips = Array.from(document.querySelectorAll("#guidanceBox li"))
        .map(item => item.textContent);

    const diseaseKey = disease.toLowerCase();
    const cropName = disease.split(" - ")[0];

    let description = "The AI model has identified a possible plant health condition. Monitor the plant carefully and consult an agricultural expert for confirmation.";

    if (diseaseKey.includes("early blight")) {
        description = "Early blight is a fungal disease that commonly affects leaves and can reduce plant health. Removing infected leaves and maintaining good airflow can help reduce its spread.";
    } else if (diseaseKey.includes("late blight")) {
        description = "Late blight is a serious plant disease that can spread rapidly in favorable conditions. Remove affected plant material and seek expert advice for suitable management.";
    } else if (diseaseKey.includes("healthy")) {
        description = "The AI model classified the uploaded leaf as healthy. Continue regular monitoring, balanced watering and good crop care.";
    }

    const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);

    const reportDate = new Date().toLocaleString();

    const createReport = (imageData) => {
        const safeTips = tips.map(tip => `<li>${escapeHTML(tip)}</li>`).join("");

        reportWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <title>AgriVision AI - Plant Health Report</title>
            <style>
                * { box-sizing: border-box; }

                body {
                    margin: 0;
                    padding: 30px;
                    background: #edf3ed;
                    font-family: Arial, sans-serif;
                    color: #24352b;
                }

                .report {
                    max-width: 850px;
                    margin: auto;
                    background: white;
                    border-radius: 18px;
                    overflow: hidden;
                    box-shadow: 0 8px 35px rgba(20,60,30,.12);
                }

                .header {
                    padding: 32px 38px;
                    color: white;
                    background: linear-gradient(120deg, #123d29, #27834b);
                }

                .brand {
                    font-size: 27px;
                    font-weight: bold;
                    letter-spacing: .5px;
                }

                .brand span { color: #b9f2c7; }

                .tag {
                    margin-top: 8px;
                    color: #d8f2df;
                    font-size: 11px;
                    letter-spacing: 2px;
                }

                .header h1 {
                    margin: 28px 0 5px;
                    font-size: 29px;
                }

                .header p {
                    margin: 0;
                    color: #e2f4e6;
                    font-size: 14px;
                }

                .content { padding: 30px 38px; }

                .section-title {
                    color: #176239;
                    font-size: 17px;
                    margin: 0 0 16px;
                }

                .main-grid {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 22px;
                }

                .photo-box {
                    background: #f0f6f0;
                    border-radius: 13px;
                    padding: 12px;
                    text-align: center;
                }

                .photo-box img {
                    width: 100%;
                    height: 220px;
                    object-fit: contain;
                    border-radius: 9px;
                    background: white;
                }

                .photo-caption {
                    font-size: 11px;
                    color: #65776a;
                    margin-top: 9px;
                    overflow-wrap: anywhere;
                }

                .diagnosis {
                    padding: 20px;
                    border-radius: 13px;
                    background: #f0f6f0;
                    border: 1px solid #dcebdd;
                }

                .status {
                    display: inline-block;
                    padding: 7px 11px;
                    border-radius: 30px;
                    background: #dcefe0;
                    color: #176239;
                    font-size: 10px;
                    font-weight: bold;
                    letter-spacing: .5px;
                }

                .diagnosis h2 {
                    color: #174e30;
                    font-size: 23px;
                    margin: 18px 0;
                }

                .small-label {
                    color: #718276;
                    font-size: 10px;
                    font-weight: bold;
                    letter-spacing: 1px;
                }

                .confidence {
                    font-size: 27px;
                    font-weight: bold;
                    color: #18834a;
                    margin-top: 7px;
                }

                .bar {
                    height: 10px;
                    background: #d6e4d8;
                    border-radius: 20px;
                    margin-top: 10px;
                    overflow: hidden;
                }

                .fill {
                    height: 100%;
                    background: linear-gradient(90deg, #2d9b58, #8acb65);
                    border-radius: 20px;
                }

                .info {
                    margin-top: 24px;
                    padding: 20px;
                    background: #f7faf7;
                    border-left: 4px solid #27834b;
                    border-radius: 8px;
                }

                .info p {
                    font-size: 13px;
                    line-height: 1.7;
                    margin: 0;
                    color: #536459;
                }

                .tips {
                    margin-top: 24px;
                    padding: 20px;
                    border-radius: 12px;
                    background: #eff7ef;
                }

                .tips ul {
                    padding-left: 22px;
                    margin-bottom: 0;
                }

                .tips li {
                    padding: 5px 0;
                    font-size: 13px;
                    line-height: 1.5;
                }

                .footer {
                    margin-top: 25px;
                    padding: 20px 38px;
                    background: #123d29;
                    color: #e0f0e3;
                    font-size: 11px;
                    line-height: 1.7;
                }

                .footer strong { color: white; }

                @page { size: A4; margin: 10mm; }

                @media print {
                    body { background: white; padding: 0; }
                    .report { box-shadow: none; border-radius: 0; }
                    .header, .footer, .tips, .diagnosis, .photo-box {
                        -webkit-print-color-adjust: exact;
                        print-color-adjust: exact;
                    }
                }

                @media screen and (max-width: 650px) {
                    body { padding: 10px; }
                    .main-grid { grid-template-columns: 1fr; }
                    .content { padding: 20px; }
                }
            </style>
        </head>
        <body>
            <div class="report">
                <header class="header">
                    <div class="brand">🌿 AgriVision <span>AI</span></div>
                    <div class="tag">SMART AGRICULTURE TECHNOLOGY</div>
                    <h1>Plant Health Report</h1>
                    <p>AI-powered plant disease detection and analysis</p>
                </header>

                <main class="content">
                    <h2 class="section-title">01 &nbsp; Analysis Overview</h2>

                    <div class="main-grid">
                        <div class="photo-box">
                            ${imageData ? `<img src="${imageData}" alt="Uploaded plant leaf">` : "<p>Plant image unavailable</p>"}
                            <div class="photo-caption">${escapeHTML(selectedFile?.name || "Uploaded plant image")}</div>
                        </div>

                        <div class="diagnosis">
                            <span class="status">${escapeHTML(status)}</span>
                            <div class="small-label" style="margin-top:20px;">IDENTIFIED CONDITION</div>
                            <h2>${escapeHTML(disease)}</h2>
                            <div class="small-label">AI CONFIDENCE SCORE</div>
                            <div class="confidence">${escapeHTML(confidence)}</div>
                            <div class="bar">
                                <div class="fill" style="width:${Math.min(100, Math.max(0, Number.parseFloat(confidence) || 0))}%"></div>
                            </div>
                        </div>
                    </div>

                    <section class="info">
                        <h2 class="section-title">02 &nbsp; Disease Information</h2>
                        <p><strong>Plant:</strong> ${escapeHTML(cropName)}</p>
                        <p style="margin-top:8px;">${escapeHTML(description)}</p>
                    </section>

                    <section class="tips">
                        <h2 class="section-title">03 &nbsp; ${escapeHTML(guidanceTitle)}</h2>
                        <ul>${safeTips}</ul>
                    </section>

                    <section class="info">
                        <h2 class="section-title">04 &nbsp; Report Details</h2>
                        <p><strong>Analysis Date:</strong> ${escapeHTML(reportDate)}</p>
                        <p><strong>Project:</strong> AgriVision AI — Plant Disease Detection System</p>
                    </section>
                </main>

                <footer class="footer">
                    <strong>Important Agricultural Note</strong><br>
                    This report contains an AI-generated prediction and is not a confirmed
                    agricultural diagnosis. The model's confidence score does not guarantee
                    real-world diagnostic accuracy. Consult an agricultural expert before
                    making treatment decisions.<br><br>
                    AgriVision AI | AI & Machine Learning Semester Project | 2026
                </footer>
            </div>
        </body>
        </html>
        `);

        reportWindow.document.close();
        setTimeout(() => reportWindow.print(), 700);
    };

    if (selectedFile) {
        const reader = new FileReader();
        reader.onload = () => createReport(reader.result);
        reader.onerror = () => {
            createReport(null);
        };
        reader.readAsDataURL(selectedFile);
    } else {
        createReport(null);
    }
});


// Smart Image Upload and Drag & Drop
const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

function handlePlantImage(file) {
    if (!file) return;

    if (!["image/jpeg", "image/png"].includes(file.type)) {
        statusMessage.textContent = "Please upload a JPG, JPEG or PNG image.";
        return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
        selectedFile = null;
        imageInput.value = "";
        previewBox.hidden = true;
        dropZone.hidden = false;
        analyzeBtn.disabled = true;
        statusMessage.textContent = "Image is too large. Please choose an image under 10 MB.";
        return;
    }

    selectedFile = file;
    previewImage.src = URL.createObjectURL(file);
    fileName.textContent = file.name;
    dropZone.hidden = true;
    previewBox.hidden = false;
    analyzeBtn.disabled = false;

    const sizeMB = (file.size / (1024 * 1024)).toFixed(2);
    statusMessage.textContent = `Image ready! ${sizeMB} MB · Ready for AI analysis.`;
}

// Validate images selected through Browse
imageInput.addEventListener("change", () => {
    const file = imageInput.files[0];
    if (file) handlePlantImage(file);
});

// Drag and Drop Events
["dragenter", "dragover"].forEach(eventName => {
    dropZone.addEventListener(eventName, event => {
        event.preventDefault();
        dropZone.classList.add("drag-active");
    });
});

["dragleave", "drop"].forEach(eventName => {
    dropZone.addEventListener(eventName, event => {
        event.preventDefault();
        dropZone.classList.remove("drag-active");
    });
});

dropZone.addEventListener("drop", event => {
    const file = event.dataTransfer.files[0];
    handlePlantImage(file);
});

console.log("Smart image upload and drag & drop activated!");


// ===== USER AUTHENTICATION & DASHBOARD SESSION =====

const AUTH_BASE = "http://127.0.0.1:8000";

async function initializeDashboard() {
    try {
        const response = await fetch(`${AUTH_BASE}/auth/me`, {
            credentials: "include"
        });

        if (!response.ok) {
            window.location.href = "auth.html";
            return;
        }

        const data = await response.json();
        const user = data.user;

        if (!user) {
            window.location.href = "auth.html";
            return;
        }

        const welcomeUser = document.getElementById("welcomeUser");

        if (welcomeUser) {
            welcomeUser.textContent = `Welcome, ${user.name}`;
        }

    } catch (error) {
        alert("Cannot connect to AgriVision AI server. Please start the backend.");
    }
}

const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {
    logoutBtn.addEventListener("click", async () => {
        logoutBtn.disabled = true;
        logoutBtn.textContent = "Logging out...";

        try {
            await fetch(`${AUTH_BASE}/auth/logout`, {
                method: "POST",
                credentials: "include"
            });
        } catch (error) {
            console.error("Logout request failed:", error);
        }

        window.location.href = "auth.html";
    });
}

initializeDashboard();


// ===== PC WEBCAM CAPTURE =====
const cameraBtn = document.getElementById("cameraBtn");
const cameraPreview = document.getElementById("cameraPreview");
const captureBtn = document.getElementById("captureBtn");
const stopCameraBtn = document.getElementById("stopCameraBtn");

let cameraStream = null;

if (cameraBtn && cameraPreview && captureBtn && stopCameraBtn) {
    cameraBtn.addEventListener("click", async () => {
        try {
            cameraStream = await navigator.mediaDevices.getUserMedia({ video: true });
            cameraPreview.srcObject = cameraStream;
            cameraPreview.hidden = false;
            captureBtn.hidden = false;
            stopCameraBtn.hidden = false;
            cameraBtn.hidden = true;
            statusMessage.textContent = "Camera ready. Capture your plant leaf.";
        } catch (error) {
            statusMessage.textContent = "Camera access failed. Please allow webcam permission.";
            alert("Unable to access webcam. Check camera permission.");
        }
    });

    captureBtn.addEventListener("click", () => {
        if (!cameraStream) return;

        const canvas = document.createElement("canvas");
        canvas.width = cameraPreview.videoWidth;
        canvas.height = cameraPreview.videoHeight;
        canvas.getContext("2d").drawImage(cameraPreview, 0, 0);

        canvas.toBlob(blob => {
            if (!blob) return;
            const file = new File([blob], "webcam-leaf.jpg", { type: "image/jpeg" });
            handlePlantImage(file);
            stopCamera();
            statusMessage.textContent = "Webcam photo captured. Ready for AI analysis.";
        }, "image/jpeg", 0.92);
    });

    function stopCamera() {
        if (cameraStream) {
            cameraStream.getTracks().forEach(track => track.stop());
            cameraStream = null;
        }
        cameraPreview.srcObject = null;
        cameraPreview.hidden = true;
        captureBtn.hidden = true;
        stopCameraBtn.hidden = true;
        cameraBtn.hidden = false;
    }

    stopCameraBtn.addEventListener("click", stopCamera);
}

console.log("PC webcam capture initialized!");

// ===== AGRIVISION AI FARMING ASSISTANT =====
(() => {
    const chatInput = document.getElementById("chatInput");
    const chatMessages = document.getElementById("chatMessages");
    const chatSendBtn = document.getElementById("chatSendBtn");
    const chatMicBtn = document.getElementById("chatMicBtn");
    const chatSpeakBtn = document.getElementById("chatSpeakBtn");
    const chatStatus = document.getElementById("chatStatus");

    if (!chatInput || !chatMessages || !chatSendBtn) return;

    const CHAT_API = "http://127.0.0.1:8000/chat";
    let lastAIAnswer = "";

    function addChatMessage(message, sender) {
        const bubble = document.createElement("div");
        bubble.className = "chat-bubble " +
            (sender === "user" ? "user-message" : "assistant-message");
        bubble.textContent = message;
        chatMessages.appendChild(bubble);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    async function sendChatMessage() {
        const message = chatInput.value.trim();
        if (!message) return;

        addChatMessage(message, "user");
        chatInput.value = "";
        chatSendBtn.disabled = true;
        chatStatus.textContent = "AgriVision AI is thinking...";

        try {
            const response = await fetch(CHAT_API, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ message })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.detail || "AI service is unavailable.");
            }

            lastAIAnswer = data.answer || "Sorry, no answer received.";
            addChatMessage(lastAIAnswer, "assistant");
            chatStatus.textContent = "Answer received successfully.";

        } catch (error) {
            addChatMessage(
                "Sorry! AI Assistant could not connect. Please check your internet and backend server.",
                "assistant"
            );
            chatStatus.textContent = "Connection error.";
            console.error("AgriVision Chat Error:", error);
        } finally {
            chatSendBtn.disabled = false;
            chatInput.focus();
        }
    }

    chatSendBtn.addEventListener("click", sendChatMessage);

    chatInput.addEventListener("keydown", event => {
        if (event.key === "Enter") sendChatMessage();
    });

    if (chatMicBtn) {
        const SpeechRecognition =
            window.SpeechRecognition || window.webkitSpeechRecognition;

        if (SpeechRecognition) {
            const recognition = new SpeechRecognition();

            recognition.lang = "hi-IN";
            recognition.continuous = true;
            recognition.interimResults = true;

            let isListening = false;
            let finalTranscript = "";

            chatMicBtn.addEventListener("click", () => {
                if (isListening) {
                    recognition.stop();
                    return;
                }

                finalTranscript = "";
                chatInput.value = "";

                try {
                    recognition.start();
                    isListening = true;
                    chatMicBtn.textContent = "Stop Listening";
                    chatStatus.textContent = "Listening... Speak now.";
                } catch (error) {
                    chatStatus.textContent =
                        "Microphone could not start. Try again.";
                }
            });

            recognition.onresult = event => {
                let interimTranscript = "";

                for (let i = event.resultIndex; i < event.results.length; i++) {
                    const transcript = event.results[i][0].transcript;

                    if (event.results[i].isFinal) {
                        finalTranscript += transcript + " ";
                    } else {
                        interimTranscript += transcript;
                    }
                }

                chatInput.value =
                    (finalTranscript + interimTranscript).trim();

                chatStatus.textContent = "Voice detected...";
            };

            recognition.onerror = event => {
                isListening = false;
                chatMicBtn.textContent = "Microphone";
                chatStatus.textContent = "Voice error: " + event.error;
            };

            recognition.onend = () => {
                isListening = false;
                chatMicBtn.textContent = "Microphone";

                const message = finalTranscript.trim();

                if (message) {
                    chatInput.value = message;
                    chatStatus.textContent = "Sending voice message to AI...";
                    sendChatMessage();
                } else {
                    chatStatus.textContent =
                        "No voice detected. Please try again.";
                }
            };
        } else {
            chatMicBtn.disabled = true;
            chatStatus.textContent =
                "Voice input is not supported by this browser.";
        }
    }

    const chatStopSpeakBtn =
        document.getElementById("chatStopSpeakBtn");

    if (chatStopSpeakBtn) {
        chatStopSpeakBtn.addEventListener("click", () => {
            if ("speechSynthesis" in window) {
                window.speechSynthesis.cancel();
                chatStatus.textContent = "Voice stopped.";
            }
        });
    }

    if (chatSpeakBtn) {
        chatSpeakBtn.addEventListener("click", () => {
            if (!lastAIAnswer) {
                chatStatus.textContent = "Ask a question first.";
                return;
            }

            if (!("speechSynthesis" in window)) {
                chatStatus.textContent =
                    "Voice output is not supported.";
                return;
            }

            window.speechSynthesis.cancel();

            const speech = new SpeechSynthesisUtterance(lastAIAnswer);
            speech.lang = "en-US";

            window.speechSynthesis.speak(speech);
            chatStatus.textContent = "Reading AI answer aloud...";
        });
    }
    console.log("AgriVision AI Farming Assistant initialized.");
})();


