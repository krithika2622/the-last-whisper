// SCREENS & BUTTONS
const login = document.getElementById("login");
const manor = document.getElementById("manor");
const investigation = document.getElementById("investigation");

const loginForm = document.getElementById("loginForm");
const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");
const loginMessage = document.getElementById("loginMessage");
const manorWelcomeQuote = document.getElementById("manorWelcomeQuote");
const caseBadge = document.getElementById("caseBadge");

const startBtn = document.getElementById("startBtn");
const backBtn = document.getElementById("backBtn");
const nextBtn = document.getElementById("nextBtn");
const solveBtn = document.getElementById("solveBtn");
const lightBtn = document.getElementById("lightBtn");
const sfxBtn = document.getElementById("sfxBtn");

const mysteryBox = document.getElementById("mysteryBox");
const closeBoxBtn = document.getElementById("closeBoxBtn");
const restartBtn = document.getElementById("restartBtn");
const twistResult = document.getElementById("twistResult");
const twistTitle = document.getElementById("twistTitle");
const twistText = document.getElementById("twistText");

const sceneTitleEl = document.querySelector(".scene-title");
const mysteryTitleEl = document.querySelector(".mystery-card h2");
const choicesContainer = document.querySelector(".choices");
const nextLevelBtn = document.getElementById("nextLevelBtn");
const pickItemsPanel = document.getElementById("pickItemsPanel");
const itemsGrid = document.getElementById("itemsGrid");
const pickedCountBadge = document.getElementById("pickedCountBadge");
const collectedListText = document.getElementById("collectedListText");

// BUILT-IN SOUND EFFECTS (WEB AUDIO API)
let isSfxOn = true;
let audioCtx = null;

function playTone(freq, duration, type = "sine", gainVal = 0.08, delay = 0) {
    if (!isSfxOn) return;
    try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return;
        if (!audioCtx) audioCtx = new AudioContextClass();
        if (audioCtx.state === "suspended") audioCtx.resume();

        const now = audioCtx.currentTime + delay;
        const osc = ctxOsc(audioCtx, type, freq, now);
        const gain = audioCtx.createGain();

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        osc.connect(gain);
        gain.connect(audioCtx.destination);

        osc.start(now);
        osc.stop(now + duration + 0.02);
    } catch (_) {
        // Ignore audio errors on restricted devices
    }
}

function ctxOsc(ctx, type, freq, now) {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    return osc;
}

const sfx = {
    click: () => playTone(520, 0.07, "triangle", 0.05),
    pick: () => {
        playTone(660, 0.09, "sine", 0.07, 0);
        playTone(880, 0.12, "sine", 0.07, 0.07);
    },
    wrong: () => {
        playTone(190, 0.18, "sawtooth", 0.06, 0);
        playTone(140, 0.24, "sawtooth", 0.06, 0.12);
    },
    solved: () => {
        playTone(440, 0.12, "triangle", 0.08, 0);
        playTone(554.37, 0.12, "triangle", 0.08, 0.1);
        playTone(659.25, 0.22, "triangle", 0.09, 0.2);
    }
};

if (sfxBtn) {
    sfxBtn.addEventListener("click", () => {
        isSfxOn = !isSfxOn;
        sfxBtn.textContent = isSfxOn ? "🔊 SFX: ON" : "🔇 SFX: OFF";
        if (isSfxOn) sfx.click();
    });
}

function showScreen(showEl, hideEl) {
    if (!showEl || !hideEl) return;

    hideEl.classList.remove("visible");
    hideEl.classList.add("hidden");

    showEl.classList.remove("hidden");
    showEl.classList.add("visible");
    showEl.scrollTop = 0;
}

// LOGIN SUBMIT
if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
        e.preventDefault();

        const name = usernameInput ? usernameInput.value.trim() : "";
        const pass = passwordInput ? passwordInput.value.trim() : "";

        if (!name || !pass) {
            sfx.wrong();
            if (loginMessage) {
                loginMessage.textContent = "Please enter Detective Name and Password.";
            }
            return;
        }

        sfx.pick();
        if (loginMessage) loginMessage.textContent = "";
        if (manorWelcomeQuote) {
            manorWelcomeQuote.textContent = `Detective ${name}, every secret has a voice. Every voice has a price.`;
        }
        updateHeaderBadge();
        showScreen(manor, login);
    });
}

if (startBtn) {
    startBtn.addEventListener("click", () => {
        sfx.click();
        showScreen(investigation, manor);
    });
}

if (backBtn) {
    backBtn.addEventListener("click", () => {
        sfx.click();
        showScreen(manor, investigation);
    });
}

// FLASHLIGHT & ROOM LIGHT TOGGLE
const flashlight = document.getElementById("flashlight");
const roomDarkness = document.getElementById("roomDarkness");
let isLightOn = true;
let idleTimer;

function updateFlashlightStyle(radius, posX = "50%", posY = "50%") {
    if (!flashlight) return;
    if (!isLightOn) {
        flashlight.style.opacity = "0";
        return;
    }
    flashlight.style.opacity = "1";
    flashlight.style.background = `
        radial-gradient(
            circle ${radius}px at ${posX} ${posY},
            rgba(255, 245, 215, 0.08) 0%,
            rgba(0, 0, 0, 0.12) 45%,
            rgba(0, 0, 0, 0.88) 100%
        )
    `;
}

function moveFlashlight(x, y) {
    if (!isLightOn || !investigation || !flashlight) return;

    const rect = investigation.getBoundingClientRect();
    const posX = `${x - rect.left}px`;
    const posY = `${y - rect.top}px`;

    updateFlashlightStyle(195, posX, posY);

    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
        if (isLightOn && flashlight) {
            flashlight.style.background = `
                radial-gradient(circle 0px at ${posX} ${posY}, transparent 0%, rgba(0, 0, 0, 0.9) 100%)
            `;
        }
    }, 1800);
}

if (lightBtn) {
    lightBtn.addEventListener("click", () => {
        sfx.click();
        isLightOn = !isLightOn;
        if (isLightOn) {
            lightBtn.textContent = "🔦 LIGHT: ON";
            if (roomDarkness) roomDarkness.classList.remove("lights-off");
            updateFlashlightStyle(195);
        } else {
            lightBtn.textContent = "🔦 LIGHT: OFF";
            if (roomDarkness) roomDarkness.classList.add("lights-off");
            if (flashlight) flashlight.style.opacity = "0";
        }
    });
}

if (investigation) {
    investigation.addEventListener("pointermove", (e) => {
        if (!investigation.classList.contains("visible") || !isLightOn) return;
        moveFlashlight(e.clientX, e.clientY);
    });

    investigation.addEventListener("pointerdown", (e) => {
        if (!investigation.classList.contains("visible") || !isLightOn) return;
        moveFlashlight(e.clientX, e.clientY);
    });
}

// TOTAL 3 LEVELS ONLY (LEVEL 4 & LEVEL 5 REMOVED)
const levels = [
    {
        levelNum: 1,
        requiredPicks: 3,
        roomTitle: "LEVEL 1 • THE MANOR HALL",
        badgeSuffix: "LEVEL 1: MANOR HALL",
        question: "LEVEL 1 DEDUCTION: WHO LEFT THE WHISPER?",
        choices: [
            { value: "eleanor", label: "1. Lady Eleanor (She stayed inside the manor)" },
            { value: "caretaker", label: "2. The Caretaker (Found near the broken watch)" },
            { value: "stranger", label: "3. Unknown Stranger (No name on the letter)" }
        ],
        nextBtnText: "NEXT LEVEL: LOCKED STUDY (LEVEL 2) →",
        clues: [
            {
                id: "l1_letter",
                tag: "STUDY DESK",
                number: "COLLECTED: UNKNOWN LETTER",
                title: "The Unknown Letter",
                caption: "EVIDENCE 001 — THE UNKNOWN LETTER",
                image: "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1200&q=85",
                text: `You picked up a torn letter from the study desk.

One line stands out clearly:

"I know what happened that night."

No signature is found at the bottom.`,
                note: "Someone left a deliberate warning in the manor."
            },
            {
                id: "l1_watch",
                tag: "STAIRCASE",
                number: "COLLECTED: BROKEN WATCH",
                title: "The Broken Pocket Watch",
                caption: "EVIDENCE 002 — THE BROKEN WATCH",
                image: "https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=1200&q=85",
                text: `You picked up a cracked pocket watch near the staircase.

The hands stopped frozen at 11:47 PM.

Fresh tool marks appear along the back cover.`,
                note: "11:47 PM seems connected to a secret from twenty years ago."
            },
            {
                id: "l1_photo",
                tag: "WALL PANEL",
                number: "COLLECTED: SCRATCHED PHOTO",
                title: "The Hidden Photograph",
                caption: "EVIDENCE 003 — THE HIDDEN PHOTOGRAPH",
                image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1200&q=85",
                text: `You picked up an old photograph behind a loose wall panel.

Three figures stand outside the manor; one face is scratched out.

Written on the back: "Never trust the one who stayed."`,
                note: "The clue points directly to the person who never left."
            },
            {
                id: "l1_candle",
                tag: "SIDE TABLE",
                number: "COLLECTED: WARM LAMP CLUE",
                title: "The Flickering Lamp",
                caption: "EVIDENCE 004 — FLICKERING LAMP",
                image: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1200&q=85",
                text: `You picked up a warm light source near the hall table.

Wax drippings lead toward the locked study door.`,
                note: "Someone walked into the study in the dark."
            }
        ],
        getResult(choice, player) {
            if (choice === "eleanor") {
                return {
                    passed: true,
                    title: "LEVEL 1 SOLVED — LADY ELEANOR",
                    text: `Well done, Detective ${player}! Lady Eleanor stayed inside the manor. Proceed to Level 2 to investigate the Locked Study!`
                };
            }
            return {
                passed: false,
                title: "WRONG SUSPECT — CHECK THE CLUES",
                text: `Not quite, Detective ${player}. Re-check the note on the back of the photograph and try again.`
            };
        }
    },
    {
        levelNum: 2,
        requiredPicks: 3,
        roomTitle: "LEVEL 2 • THE LOCKED STUDY (CRIMINAL CASE)",
        badgeSuffix: "LEVEL 2: LOCKED STUDY",
        question: "LEVEL 2 DEDUCTION: WHO FORGED THE ESTATE LEDGER?",
        choices: [
            { value: "lawyer", label: "1. The Estate Lawyer (Forged property transfer & forced drawer)" },
            { value: "caretaker", label: "2. The Caretaker (Only swept the corridor at 11:47)" },
            { value: "eleanor", label: "3. Lady Eleanor (Left hints to expose the fraud)" }
        ],
        nextBtnText: "NEXT LEVEL: WINE CELLAR VAULT (LEVEL 3) →",
        clues: [
            {
                id: "l2_will",
                tag: "VANITY DESK",
                number: "COLLECTED: ORIGINAL WILL",
                title: "The Sealed Original Will",
                caption: "EVIDENCE 005 — ORIGINAL WILL",
                image: "https://images.unsplash.com/photo-1473186578172-c141e6725ee2?auto=format&fit=crop&w=1200&q=85",
                text: `You picked up the sealed original will inside the vanity drawer.

It names a secret partner who stood to gain everything if the manor was abandoned.`,
                note: "Fear of ghosts kept investigators away—until now."
            },
            {
                id: "l2_tape",
                tag: "GRAMOPHONE",
                number: "COLLECTED: WHISPER REEL",
                title: "The Whisper Recording",
                caption: "EVIDENCE 006 — WHISPER REEL",
                image: "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=85",
                text: `You picked up a hidden voice cylinder beside the gramophone.

When played softly, it repeats: "Every secret has a voice..."`,
                note: "The 'haunted whisper' was a deliberate trap to scare off intruders."
            },
            {
                id: "l2_ring",
                tag: "WINDOW SILL",
                number: "COLLECTED: TIMED POCKET WATCH",
                title: "The Midnight Watch",
                caption: "EVIDENCE 007 — MIDNIGHT WATCH",
                image: "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=1200&q=85",
                text: `You picked up a midnight watch left on the window ledge.

It matches the exact mark pressed into the sealed envelope.`,
                note: "All pieces of the criminal conspiracy are now in your hands."
            },
            {
                id: "l2_map",
                tag: "WALL SAFE",
                number: "COLLECTED: CONTRACT SKETCH",
                title: "The Secret Passage Contract",
                caption: "EVIDENCE 008 — PASSAGE CONTRACT",
                image: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=85",
                text: `You picked up a hand-drawn contract showing hidden passages behind every wall.

Whoever drew it planned the entire night down to 11:47 PM.`,
                note: "The mastermind planned every move from the shadows."
            }
        ],
        getResult(choice, player) {
            if (choice === "lawyer") {
                return {
                    passed: true,
                    title: "LEVEL 2 SOLVED — THE ESTATE LAWYER",
                    text: `Sharp criminal work, Detective ${player}! The Estate Lawyer forged the ledger and forced the drawer. Head down to Level 3: The Wine Cellar!`
                };
            }
            return {
                passed: false,
                title: "WRONG DEDUCTION — CHECK THE LEDGER & NOTE",
                text: `Try again, Detective ${player}. Look at who had legal control over the property transfer.`
            };
        }
    },
    {
        levelNum: 3,
        requiredPicks: 3,
        roomTitle: "LEVEL 3 • THE WINE CELLAR VAULT (FINAL LEVEL)",
        badgeSuffix: "LEVEL 3: WINE CELLAR",
        question: "FINAL LEVEL DEDUCTION: WHO HID THE STOLEN BOND IN THE CELLAR?",
        choices: [
            { value: "archivist", label: "1. The Night Archivist (Hid the bearer bond behind cask #09)" },
            { value: "gardener", label: "2. The Groundskeeper (Only checked cellar pipes)" },
            { value: "lawyer", label: "3. The Estate Lawyer (Already left the manor)" }
        ],
        clues: [
            {
                id: "l3_bond",
                tag: "WINE CASK #09",
                number: "COLLECTED: BEARER BOND",
                title: "The Hidden Bearer Bond",
                caption: "CASE FILE 009 — BEARER BOND",
                image: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=85",
                text: `You picked up a high-value bearer bond hidden behind cask #09.

The serial number links directly to the missing estate funds.`,
                note: "Whoever hid this bond knew the cellar's blind spots."
            },
            {
                id: "l3_lantern",
                tag: "STONE LEDGE",
                number: "COLLECTED: WARM LANTERN",
                title: "The Warm Cellar Light",
                caption: "CASE FILE 010 — WARM CELLAR LIGHT",
                image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=85",
                text: `You picked up a warm light source near the cellar steps.

Someone visited the cellar just minutes before you arrived.`,
                note: "The culprit was recently down here in the dark."
            },
            {
                id: "l3_badge",
                tag: "WOODEN CRATE",
                number: "COLLECTED: ARCHIVE TIMEPIECE",
                title: "The Cellar Shift Watch",
                caption: "CASE FILE 011 — CELLAR SHIFT WATCH",
                image: "https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&w=1200&q=85",
                text: `You picked up a shift watch marked "NIGHT ARCHIVIST — SUB-LEVEL".

Only one person holds clearance for the lower cellar racks.`,
                note: "The shift log narrows down the suspect list fast."
            },
            {
                id: "l3_chalk",
                tag: "CELLAR WALL",
                number: "COLLECTED: LENS EVIDENCE",
                title: "The Hidden Lens Clue",
                caption: "CASE FILE 012 — HIDDEN LENS CLUE",
                image: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?auto=format&fit=crop&w=1200&q=85",
                text: `You picked up a dark optical lens beside the number "11:47".

A faint arrow points up toward the Master Chamber.`,
                note: "Every room connects to the Master Chamber at the top."
            }
        ],
        getResult(choice, player) {
            if (choice === "archivist") {
                return {
                    passed: true,
                    title: "ALL 3 LEVELS SOLVED! CASE CLOSED",
                    text: `Case complete, Detective ${player}! You uncovered the full conspiracy across all 3 levels of Blackwood Manor.`
                };
            }
            return {
                passed: false,
                title: "NOT THE FINAL ANSWER",
                text: `Close, Detective ${player}, but check who had sub-level cellar access and hid the bond.`
            };
        }
    }
];

let currentLevelIndex = 0;
let currentClue = 0;
const collectedIds = new Set();

function getDetectiveName() {
    return (usernameInput && usernameInput.value.trim()) || "Detective";
}

function updateHeaderBadge() {
    if (!caseBadge) return;
    const lvl = levels[currentLevelIndex];
    caseBadge.textContent = `CASE #049 • DET. ${getDetectiveName().toUpperCase()} • ${lvl.badgeSuffix}`;
}

function setEvidenceImage(src) {
    const evImg = document.getElementById("evidenceImage");
    if (!evImg) return;
    evImg.onerror = () => {
        evImg.onerror = null;
        evImg.src = "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1200&q=85";
    };
    evImg.src = src;
}

function renderClueToNotebook(c, statusMsg = "") {
    const clueNumEl = document.getElementById("clueNumber");
    const clueTitleEl = document.getElementById("clueTitle");
    const clueTextEl = document.getElementById("clueText");
    const evidenceCapEl = document.getElementById("evidenceCaption");
    const noteEl = document.getElementById("detectiveNote");
    const statusEl = document.getElementById("clueStatus");

    if (clueNumEl) clueNumEl.textContent = c.number;
    if (clueTitleEl) clueTitleEl.textContent = c.title;
    if (clueTextEl) clueTextEl.textContent = c.text;
    if (evidenceCapEl) evidenceCapEl.textContent = c.caption;
    setEvidenceImage(c.image);
    if (noteEl) noteEl.innerHTML = "<strong>Detective's observation:</strong> " + c.note;
    if (statusEl) statusEl.textContent = statusMsg;
}

function updateCollectedBag(lvl) {
    if (!collectedListText) return;
    const pickedItems = lvl.clues.filter((item) => collectedIds.has(item.id));
    if (pickedItems.length === 0) {
        collectedListText.textContent = "No evidence collected yet.";
    } else {
        collectedListText.textContent = pickedItems.map((item) => `✓ ${item.title}`).join(" • ");
    }
}

function renderPickItemsUI(lvl) {
    if (!itemsGrid || !pickedCountBadge) return;

    const needed = lvl.requiredPicks || 3;
    pickedCountBadge.textContent = `COLLECTED: ${collectedIds.size} / ${needed}`;
    updateCollectedBag(lvl);
    itemsGrid.innerHTML = "";

    lvl.clues.forEach((item, idx) => {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "item-card";
        if (collectedIds.has(item.id)) {
            card.classList.add("picked");
        }

        const badgeState = collectedIds.has(item.id) ? " • COLLECTED" : " • PICK ITEM";
        card.innerHTML = `
            <span class="item-card-tag">${item.tag}${badgeState}</span>
            <span class="item-card-name">${item.title}</span>
        `;

        card.addEventListener("click", () => {
            sfx.pick();
            currentClue = idx;
            collectedIds.add(item.id);
            renderPickItemsUI(lvl);

            const unlocked = collectedIds.size >= needed;
            if (solveBtn) solveBtn.disabled = !unlocked;

            const msg = unlocked
                ? `Collected ${collectedIds.size} items! Click SOLVE MYSTERY to make your deduction.`
                : `Picked & collected "${item.title}". Collect ${needed - collectedIds.size} more to unlock SOLVE MYSTERY.`;

            renderClueToNotebook(item, msg);
        });

        itemsGrid.appendChild(card);
    });
}

function renderChoices() {
    if (!choicesContainer) return;
    const lvl = levels[currentLevelIndex];
    if (mysteryTitleEl) mysteryTitleEl.textContent = lvl.question;

    choicesContainer.innerHTML = "";
    lvl.choices.forEach((opt) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "choice-btn";
        btn.dataset.choice = opt.value;
        btn.textContent = opt.label;

        btn.addEventListener("click", () => {
            choicesContainer.querySelectorAll(".choice-btn").forEach((b) => b.classList.remove("selected-choice"));
            btn.classList.add("selected-choice");

            const outcome = lvl.getResult(opt.value, getDetectiveName());
            if (twistResult) twistResult.classList.remove("hidden");
            if (restartBtn) restartBtn.classList.remove("hidden");
            if (twistTitle) twistTitle.textContent = outcome.title;
            if (twistText) twistText.textContent = outcome.text;

            const hasNextLevel = currentLevelIndex < levels.length - 1;

            if (outcome.passed) {
                sfx.solved();
                if (typeof unlockSearchAfterLevel1 === "function") {
                    unlockSearchAfterLevel1();
                }
                if (nextLevelBtn) {
                    if (hasNextLevel && lvl.nextBtnText) {
                        nextLevelBtn.textContent = lvl.nextBtnText;
                        nextLevelBtn.classList.remove("hidden");
                    } else {
                        nextLevelBtn.classList.add("hidden");
                    }
                }
            } else {
                sfx.wrong();
                if (nextLevelBtn) {
                    nextLevelBtn.classList.add("hidden");
                }
            }
        });

        choicesContainer.appendChild(btn);
    });
}

function showClue(index) {
    const lvl = levels[currentLevelIndex];
    if (!lvl) return;
    const c = lvl.clues[index];
    if (!c) return;

    if (sceneTitleEl) sceneTitleEl.textContent = lvl.roomTitle;
    updateHeaderBadge();

    if (pickItemsPanel) pickItemsPanel.classList.remove("hidden");
    if (nextBtn) nextBtn.classList.remove("hidden");
    renderPickItemsUI(lvl);

    const needed = lvl.requiredPicks || 3;
    const unlocked = collectedIds.size >= needed;
    if (solveBtn) solveBtn.disabled = !unlocked;

    const msg = unlocked
        ? `Collected ${collectedIds.size} items! Click SOLVE MYSTERY.`
        : `Click items in the panel to pick & collect them (${collectedIds.size}/${needed} collected).`;

    renderClueToNotebook(c, msg);
}

if (nextBtn) {
    nextBtn.addEventListener("click", () => {
        sfx.click();
        const lvl = levels[currentLevelIndex];
        currentClue = (currentClue + 1) % lvl.clues.length;
        showClue(currentClue);
    });
}

if (solveBtn && mysteryBox) {
    solveBtn.addEventListener("click", () => {
        sfx.click();
        renderChoices();
        if (twistResult) twistResult.classList.add("hidden");
        if (restartBtn) restartBtn.classList.add("hidden");
        if (nextLevelBtn) nextLevelBtn.classList.add("hidden");
        mysteryBox.classList.remove("hidden");
    });
}

if (closeBoxBtn && mysteryBox) {
    closeBoxBtn.addEventListener("click", () => {
        sfx.click();
        mysteryBox.classList.add("hidden");
    });
}

function startLevel(levelIdx) {
    const safeIdx = Math.max(0, Math.min(levels.length - 1, levelIdx));
    currentLevelIndex = safeIdx;
    currentClue = 0;
    collectedIds.clear();
    if (solveBtn) solveBtn.disabled = true;
    if (mysteryBox) mysteryBox.classList.add("hidden");
    if (twistResult) twistResult.classList.add("hidden");
    if (restartBtn) restartBtn.classList.add("hidden");
    if (nextLevelBtn) nextLevelBtn.classList.add("hidden");
    showClue(0);
}

if (nextLevelBtn) {
    nextLevelBtn.addEventListener("click", () => {
        sfx.pick();
        if (currentLevelIndex < levels.length - 1) {
            startLevel(currentLevelIndex + 1);
        } else {
            startLevel(0);
        }
    });
}

if (restartBtn) {
    restartBtn.addEventListener("click", () => {
        sfx.click();
        startLevel(currentLevelIndex);
    });
}

window.addEventListener("resize", () => {
    if (isLightOn && investigation && investigation.classList.contains("visible")) {
        updateFlashlightStyle(195);
    }
});

showClue(0);