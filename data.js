// data.js - 汪汪队数学大冒险 题库数据 (gemini-3-Pro 算法生成版)
// 本文件通过算法引擎，自动为 14 个关卡各生成 50 道题目，总计 700 题。

const iconsList = ["🍎", "🍐", "🍊", "🍋", "🍌", "🍉", "🍇", "🍓", "🍑", "🍍", "🐶", "🐱", "🐰", "🦊", "🐻", "🐼", "🐯", "🦁", "🐸", "🐥"];

// 核心工具：随机数生成器
function rand(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

// 核心工具：随机获取图标
function getIcon() {
    return iconsList[rand(0, iconsList.length - 1)];
}

// 核心工具：生成混淆选项 (确保包含正确答案，且选项不重复)
function getOptions(answer, count = 4) {
    let opts = new Set([answer]);
    let attempts = 0;
    while(opts.size < count && attempts < 100) {
        // 围绕正确答案上下浮动生成干扰项
        let fake = answer + rand(-5, 5); 
        if(fake >= 0 && fake !== answer) opts.add(fake);
        attempts++;
    }
    return Array.from(opts).sort((a, b) => a - b);
}

// 题库生成引擎
function generateLevels() {
    const levelNames = [
        "数的组成", "数数游戏", "比大小", "百数表", "减法应用", 
        "摆一摆", "相对大小", "提取信息", "破十法", "口算加减", 
        "数图形", "分堆问题", "看图列式", "解决问题"
    ];

    let generatedLevels = [];

    for (let i = 0; i < 14; i++) {
        let levelId = i + 1;
        let level = { id: levelId, name: levelNames[i], questions: [] };

        // 每个关卡生成 50 道题
        for (let j = 0; j < 50; j++) {
            let q = {};
            let icon1 = getIcon();
            let icon2 = getIcon();
            while(icon1 === icon2) icon2 = getIcon(); // 确保两个图标不同

            switch(levelId) {
                case 1: // 数的组成 (基本认知 5-20)
                    let c1 = rand(5, 20);
                    q = { type: "basic", text: `数一数，${icon1}一共有几个？`, icon: icon1, count: c1, answer: c1, options: getOptions(c1) };
                    break;

                case 2: // 数数游戏 (2个2个或5个5个数)
                    let step = rand(0, 1) === 0 ? 2 : 5;
                    let c2 = rand(3, 8) * step;
                    q = { type: "basic", text: `${step}个${step}个地数，图里有几个${icon1}？`, icon: icon1, count: c2, answer: c2, options: getOptions(c2) };
                    break;

                case 3: // 比大小
                    let lCount = rand(5, 15);
                    let rCount = rand(5, 15);
                    let ans3 = lCount > rCount ? ">" : (lCount < rCount ? "<" : "=");
                    let text3 = ans3 === "=" ? "两边一样多吗？" : "比一比，哪边更多？";
                    q = { type: "compare", text: text3, lIcon: icon1, lCount: lCount, rIcon: icon2, rCount: rCount, answer: ans3, options: ["<", ">", "="] };
                    break;

                case 4: // 百数表 (找规律)
                    let startNum = rand(10, 80);
                    let patternStep = rand(1, 3);
                    let missIndex = rand(1, 2); // 隐藏第2或第3个数
                    let seq = [startNum, startNum + patternStep, startNum + patternStep * 2, startNum + patternStep * 3];
                    let ans4 = seq[missIndex];
                    seq[missIndex] = "( ? )";
                    q = { type: "math", text: `规律填数：${seq.join(", ")}`, answer: ans4, options: getOptions(ans4) };
                    break;

                case 5: // 减法应用
                    let total5 = rand(10, 20);
                    let rem5 = rand(2, total5 - 2);
                    let ans5 = total5 - rem5;
                    q = { type: "sub", text: `原来有 ${total5} 个${icon1}，拿走 ${rem5} 个，还剩几个？`, icon: icon1, total: total5, rem: rem5, answer: ans5, options: getOptions(ans5) };
                    break;

                case 6: // 摆一摆 (大数认知)
                    let c6 = rand(15, 35);
                    q = { type: "basic", text: `这里有 ${c6} 个${icon1}，请选出正确的数字。`, icon: icon1, count: c6, answer: c6, options: getOptions(c6) };
                    break;

                case 7: // 相对大小 (文字逻辑)
                    let base7 = rand(10, 30);
                    let isMuchMore = rand(0, 1) === 0;
                    let ans7 = isMuchMore ? base7 + rand(15, 25) : base7 + rand(2, 6);
                    let desc = isMuchMore ? "【多得多】" : "【多一些】";
                    q = { type: "math", text: `小明有 ${base7} 个${icon1}，小红比他${desc}，小红可能有几个？`, answer: ans7, options: getOptions(ans7, 4).map(x => x === ans7 ? x : (isMuchMore ? base7 + rand(-5, 5) : base7 + rand(15, 30))) };
                    if(!q.options.includes(ans7)) q.options[rand(0,3)] = ans7; // 确保包含答案
                    q.options.sort((a, b) => a - b);
                    break;

                case 8: // 提取信息 (混合加减)
                    let isAdd8 = rand(0, 1) === 0;
                    if (isAdd8) {
                        let a8 = rand(5, 12), b8 = rand(4, 10);
                        q = { type: "mix", text: `图里有 ${a8} 个${icon1}和 ${b8} 个${icon2}，一共有多少个？`, icon1: icon1, count1: a8, icon2: icon2, count2: b8, answer: a8 + b8, options: getOptions(a8 + b8) };
                    } else {
                        let t8 = rand(12, 20), r8 = rand(3, 9);
                        q = { type: "sub", text: `果园里有 ${t8} 个${icon1}，摘走了 ${r8} 个，还剩几个？`, icon: icon1, total: t8, rem: r8, answer: t8 - r8, options: getOptions(t8 - r8) };
                    }
                    break;

                case 9: // 破十法 (退位减法 11~18 减 2~9)
                    let a9 = rand(11, 18);
                    let b9 = rand((a9 % 10) + 1, 9); // 确保需要退位
                    q = { type: "math", text: `用破十法算一算：${a9} - ${b9} = ？`, answer: a9 - b9, options: getOptions(a9 - b9) };
                    break;

                case 10: // 口算加减
                    let isAdd10 = rand(0, 1) === 0;
                    let a10 = rand(5, 15), b10 = rand(3, 9);
                    if (isAdd10) {
                        q = { type: "math", text: `直接口算：${a10} + ${b10} = ？`, answer: a10 + b10, options: getOptions(a10 + b10) };
                    } else {
                        let max = Math.max(a10, b10), min = Math.min(a10, b10);
                        q = { type: "math", text: `直接口算：${max} - ${min} = ？`, answer: max - min, options: getOptions(max - min) };
                    }
                    break;

                case 11: // 数图形 (加法视觉化)
                    let c11a = rand(4, 12), c11b = rand(4, 12);
                    q = { type: "mix", text: `数一数，${icon1}和${icon2}一共有多少个？`, icon1: icon1, count1: c11a, icon2: icon2, count2: c11b, answer: c11a + c11b, options: getOptions(c11a + c11b) };
                    break;

                case 12: // 分堆问题 (除法概念)
                    let groupSize = rand(2, 5);
                    let groups = rand(3, 6);
                    let total12 = groupSize * groups;
                    q = { type: "math", text: `${total12} 个${icon1}，${groupSize} 个一组地圈，能圈几组？`, answer: groups, options: getOptions(groups, 4).filter(x => x > 0) };
                    if(q.options.length < 4) q.options = [groups-1, groups, groups+1, groups+2].filter(x=>x>0).slice(0,4);
                    if(!q.options.includes(groups)) q.options[0] = groups;
                    q.options.sort((a,b)=>a-b);
                    break;

                case 13: // 看图列式
                    let isAdd13 = rand(0, 1) === 0;
                    if (isAdd13) {
                        let a13 = rand(5, 10), b13 = rand(5, 10);
                        q = { type: "mix", text: `左边 ${a13} 个，右边 ${b13} 个，一共几个？`, icon1: icon1, count1: a13, icon2: icon1, count2: b13, answer: a13 + b13, options: getOptions(a13 + b13) };
                    } else {
                        let t13 = rand(15, 25), r13 = rand(5, 12);
                        q = { type: "sub", text: `原来有 ${t13} 个，去掉了 ${r13} 个，还剩几个？`, icon: icon1, total: t13, rem: r13, answer: t13 - r13, options: getOptions(t13 - r13) };
                    }
                    break;

                case 14: // 解决问题 (多步计算)
                    let start14 = rand(8, 15);
                    let sub14 = rand(2, 6);
                    let add14 = rand(3, 8);
                    let ans14 = start14 - sub14 + add14;
                    q = { type: "math", text: `小明有 ${start14} 个${icon1}，送给朋友 ${sub14} 个，妈妈又给他 ${add14} 个，现在有几个？`, answer: ans14, options: getOptions(ans14) };
                    break;
            }
            level.questions.push(q);
        }
        generatedLevels.push(level);
    }
    return generatedLevels;
}

// 立即执行算法，生成包含 700 题的题库数组，供 game.js 调用
const levels = generateLevels();
