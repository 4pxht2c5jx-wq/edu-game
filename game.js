// game.js - 核心引擎逻辑 (支持提前击杀结算与动态星级)

let currentLevel = 0;
let currentQ = 0;
let isLocked = false;

// 气血系统策划数值
const PAW_MAX_HP = 100;
const WOLF_MAX_HP = 100;
const WOLF_DMG_PER_HIT = 20; // 答对5次击杀
const PAW_DMG_PER_HIT = 10;  

let pawHP = PAW_MAX_HP;
let wolfHP = WOLF_MAX_HP;

// 本轮游戏状态追踪
let roundQuestions = []; 
let roundCorrect = 0;    
let currentStreak = 0;   
let maxStreak = 0;       

let userStars = JSON.parse(localStorage.getItem('wangwangStars')) || {};

const synth = window.speechSynthesis;
let audioCtx;

function initAudio() {
    try {
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
    } catch (e) {
        console.warn('Audio init failed:', e);
    }
}

function speakText(text) {
    try {
        if (!synth) return;
        if (synth.speaking) synth.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'zh-CN'; u.rate = 1.2; u.pitch = 1.5;
        synth.speak(u);
    } catch (e) {
        console.warn('Speech failed:', e);
    }
}

function showLevelSelect() {
    initAudio();
    isLocked = false;
    document.getElementById('start-overlay').style.display = 'none';
    document.getElementById('game-container').style.display = 'none';
    document.getElementById('back-btn').style.display = 'none';
    document.getElementById('summary-overlay').style.display = 'none';
    document.getElementById('level-select').style.display = 'flex';

    const grid = document.getElementById('levelGrid');
    grid.innerHTML = '';
    
    let totalStars = 0;

    levels.forEach((l, idx) => {
        const starsCount = userStars[l.id] || 0;
        totalStars += starsCount;
        
        let starsStr = "";
        for(let i=0; i<3; i++) {
            starsStr += i < starsCount ? "⭐" : "☆";
        }

        const btn = document.createElement('button');
        btn.className = 'level-btn';
        btn.innerHTML = `<span>关卡 ${l.id}: ${l.name}</span><span class="level-stars">${starsStr}</span>`;
        btn.onclick = () => startLevel(idx);
        grid.appendChild(btn);
    });

    document.getElementById('total-stars-display').innerText = `总计获得: ${totalStars} ⭐`;
}

function shuffleArray(array) {
    let arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

function startLevel(idx) {
    currentLevel = idx;
    currentQ = 0;
    pawHP = PAW_MAX_HP;
    wolfHP = WOLF_MAX_HP;
    isLocked = false;
    roundCorrect = 0;
    currentStreak = 0;
    maxStreak = 0;

    const allQuestions = levels[idx].questions;
    roundQuestions = shuffleArray(allQuestions).slice(0, 10);

    document.getElementById('level-select').style.display = 'none';
    document.getElementById('summary-overlay').style.display = 'none';
    document.getElementById('game-container').style.display = 'block';
    document.getElementById('back-btn').style.display = 'block';
    document.getElementById('level-display').innerText = `关卡 ${levels[idx].id}: ${levels[idx].name}`;

    updateHP();
    loadQuestion();
}

function updateHP() {
    document.getElementById('paw-health').style.width = (pawHP / PAW_MAX_HP * 100) + '%';
    document.getElementById('paw-hp-text').innerText = `${pawHP} / ${PAW_MAX_HP}`;
    
    document.getElementById('wolf-health').style.width = (wolfHP / WOLF_MAX_HP * 100) + '%';
    document.getElementById('wolf-hp-text').innerText = `${wolfHP} / ${WOLF_MAX_HP}`;
}

function showFloatingDamage(sideId, damageAmount) {
    if (damageAmount <= 0) return;
    const side = document.getElementById(sideId);
    const dmg = document.createElement('div');
    dmg.className = 'damage-float';
    dmg.innerText = `-${damageAmount}`;
    side.appendChild(dmg);
    
    setTimeout(() => {
        if (dmg.parentNode) dmg.parentNode.removeChild(dmg);
    }, 1000);
}

function renderIcons(icon, count, rem = 0) {
    let html = '';
    for (let i = 0; i < count; i++) {
        if (i < rem) {
            html += `<span style="opacity:0.3;text-decoration:line-through;">${icon}</span>`;
        } else {
            html += `<span>${icon}</span>`;
        }
    }
    return html;
}

function loadQuestion() {
    const q = roundQuestions[currentQ];
    document.getElementById('progress-display').innerText = `进度: ${currentQ + 1}/10`;
    document.getElementById('question').innerText = q.text;

    const content = document.getElementById('content-area');
    content.innerHTML = '';

    if (q.type === 'basic') {
        content.innerHTML = `<div class="fruit-display">${renderIcons(q.icon, q.count)}</div>`;
    } else if (q.type === 'mix') {
        content.innerHTML = `<div class="fruit-display">${renderIcons(q.icon1, q.count1)} ${renderIcons(q.icon2, q.count2)}</div>`;
    } else if (q.type === 'compare') {
        content.innerHTML = `
            <div class="compare-area">
                <div class="compare-box">${renderIcons(q.lIcon, q.lCount)}</div>
                <span style="color:#ff4757">？</span>
                <div class="compare-box">${renderIcons(q.rIcon, q.rCount)}</div>
            </div>`;
    } else if (q.type === 'sub') {
        content.innerHTML = `
            <div class="fruit-display">${renderIcons(q.icon, q.total, q.rem)}</div>
            <div class="math-display">${q.total} - ${q.rem} = ?</div>`;
    } else if (q.type === 'math') {
        content.innerHTML = `<div class="math-display">请仔细思考哦~</div>`;
    }

    const optsDiv = document.getElementById('options');
    optsDiv.innerHTML = '';

    q.options.forEach(opt => {
        const btn = document.createElement('button');
        btn.className = 'btn';
        btn.innerText = opt;
        btn.onclick = () => submitAnswer(opt, q.answer);
        optsDiv.appendChild(btn);
    });
}

function submitAnswer(sel, cor) {
    if (isLocked) return;
    isLocked = true;

    const btns = document.querySelectorAll('#options .btn');
    btns.forEach(b => b.disabled = true);

    const pawSide = document.getElementById('paw-side');
    const wolfSide = document.getElementById('wolf-side');

    if (sel === cor) {
        let actualDmg = Math.min(wolfHP, WOLF_DMG_PER_HIT);
        wolfHP = Math.max(0, wolfHP - WOLF_DMG_PER_HIT);
        
        roundCorrect++;
        currentStreak++;
        if(currentStreak > maxStreak) maxStreak = currentStreak;

        pawSide.classList.add('attacking');
        wolfSide.classList.add('hurt');
        showFloatingDamage('wolf-side', actualDmg);
        
        if (wolfHP === 0) {
            showToast('大灰狼被击败了！关卡胜利！', true);
            speakText('太棒了，大灰狼被打跑了！');
        } else {
            showToast('答对了！汪汪队攻击！', true);
            speakText('答对了，汪汪队出击！');
        }
    } else {
        let actualDmg = Math.min(pawHP, PAW_DMG_PER_HIT);
        pawHP = Math.max(0, pawHP - PAW_DMG_PER_HIT);
        
        currentStreak = 0; 

        wolfSide.classList.add('attacking');
        pawSide.classList.add('hurt');
        showFloatingDamage('paw-side', actualDmg);
        
        showToast('答错了！大灰狼反击！', false);
        speakText('哎呀，答错了，小心大灰狼！');
    }

    updateHP();

    setTimeout(() => {
        pawSide.classList.remove('attacking', 'hurt');
        wolfSide.classList.remove('attacking', 'hurt');
    }, 400);

    setTimeout(() => {
        currentQ++;
        // 核心修改：如果大灰狼血量为0，或者10题已经答完，则结束关卡
        if (wolfHP === 0 || currentQ >= 10) {
            showSummary();
        } else {
            isLocked = false;
            loadQuestion();
        }
    }, 1500);
}

function showToast(msg, isSuccess) {
    const t = document.getElementById('toast-message');
    t.innerText = msg;
    t.style.background = isSuccess ? 'rgba(46, 213, 115, 0.95)' : 'rgba(255, 71, 87, 0.95)';
    t.classList.add('show');
    setTimeout(() => { t.classList.remove('show'); }, 1200);
}

// 结算与星级评定 (重构以适配提前击杀)
function showSummary() {
    let stars = 0;
    
    // 只有击败大灰狼才能获得星星
    if (wolfHP === 0) {
        if (maxStreak >= 5) {
            stars = 3; // 5连绝杀
        } else if (currentQ <= 8) {
            stars = 2; // 8题内击杀
        } else {
            stars = 1; // 10题内击杀
        }
    } else {
        stars = 0; // 10题耗尽未击杀
    }

    // 更新最高星级记录
    const levelId = levels[currentLevel].id;
    if (!userStars[levelId] || stars > userStars[levelId]) {
        userStars[levelId] = stars;
        localStorage.setItem('wangwangStars', JSON.stringify(userStars));
    }

    let starsHtml = "";
    for(let i=0; i<3; i++) {
        starsHtml += i < stars ? "⭐" : "☆";
    }

    document.getElementById('summary-stars').innerText = starsHtml;
    
    let accuracy = Math.round((roundCorrect / currentQ) * 100);
    let titleText = wolfHP === 0 ? "<span style='color:#2ed573'>战斗胜利！大灰狼被击退！</span>" : "<span style='color:#ff4757'>挑战失败！大灰狼逃跑了...</span>";

    document.getElementById('summary-stats').innerHTML = `
        <div style="font-size: 22px; margin-bottom: 10px;">${titleText}</div>
        共用回合：${currentQ} 题<br>
        命中次数：${roundCorrect} 次<br>
        正确率：${accuracy}%
    `;

    document.getElementById('summary-overlay').style.display = 'flex';
}

function continueLevel() {
    startLevel(currentLevel);
}

window.addEventListener('DOMContentLoaded', () => {
    showLevelSelect();
});
