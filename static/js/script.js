

// 工具函数：格式化数字，当小数点后只有0时省去
function formatNumber(num, decimals = 4) {
    // 如果不是数字或为空，返回空字符串
    if (isNaN(num) || num === null || !isFinite(num)) return '';
    
    // 四舍五入到指定小数位数
    const rounded = Number(num.toFixed(decimals));
    
    // 如果是整数，返回整数形式，否则返回原始小数形式
    return rounded % 1 === 0 ? rounded.toString() : rounded.toString();
}

// 单位换算因子
const lengthConversionFactors = {
    meters: { centimeters: 100, millimeters: 1000, inches: 39.3701, feet: 3.28084 },
    centimeters: { meters: 0.01, millimeters: 10, inches: 0.393701, feet: 0.0328084 },
    millimeters: { meters: 0.001, centimeters: 0.1, inches: 0.0393701, feet: 0.00328084 },
    inches: { meters: 0.0254, centimeters: 2.54, millimeters: 25.4, feet: 0.0833333 },
    feet: { meters: 0.3048, centimeters: 30.48, millimeters: 304.8, inches: 12 }
};

// 获取所有输入元素
const inputElements = {
    meters: document.getElementById('meters'),
    centimeters: document.getElementById('centimeters'),
    millimeters: document.getElementById('millimeters'),
    inches: document.getElementById('inches'),
    feet: document.getElementById('feet')
};

const displays = {
    cmIn: document.getElementById('cm-in-display'),
    mFt: document.getElementById('m-ft-display')
};

const copyButtons = {
    cmIn: document.getElementById('copy-cm-in'),
    mFt: document.getElementById('copy-m-ft'),
    unitButtons: document.querySelectorAll('.copy-btn') // 所有单位复制按钮
};

const resetButton = document.getElementById('reset-btn');
const copyToast = document.getElementById('copy-toast');
const toastIcon = document.getElementById('toast-icon');
const toastMessage = document.getElementById('toast-message');

// 防止输入时的循环触发
let isCalculating = false;

// 当某个单位输入变化时，更新其他所有单位
function updateUnits(sourceUnit, sourceValue) {
    if (isCalculating) return;
    isCalculating = true;
    
    // 处理空值情况
    if (sourceValue === null || sourceValue === undefined || sourceValue === '' || isNaN(sourceValue) || !isFinite(sourceValue)) {
        Object.keys(inputElements).forEach(unit => {
            inputElements[unit].value = '';
        });
        displays.cmIn.value = '';
        displays.mFt.value = '';
        isCalculating = false;
        return;
    }
    
    // 处理0值情况 - 所有单位都设为0
    if (sourceValue === 0) {
        Object.keys(inputElements).forEach(unit => {
            inputElements[unit].value = '0';
        });
        displays.cmIn.value = '0 cm / 0 in';
        displays.mFt.value = '0 m / 0 ft';
        isCalculating = false;
        return;
    }
    
    // 正常转换为其他单位
    const factors = lengthConversionFactors[sourceUnit];
    if (factors) {
        Object.keys(factors).forEach(targetUnit => {
            if (inputElements[targetUnit]) {
                const convertedValue = sourceValue * factors[targetUnit];
                inputElements[targetUnit].value = formatNumber(convertedValue);
            }
        });
    }
    
    // 更新特殊展示
    updateDisplays();
    
    isCalculating = false;
}

// 更新特殊展示框
function updateDisplays() {
    // 获取当前值
    const cm = parseFloat(inputElements.centimeters.value) || 0;
    const inch = parseFloat(inputElements.inches.value) || 0;
    const meter = parseFloat(inputElements.meters.value) || 0;
    const ft = parseFloat(inputElements.feet.value) || 0;
    
    displays.cmIn.value = `${formatNumber(cm, 2)} cm / ${formatNumber(inch, 2)} in`;
    displays.mFt.value = `${formatNumber(meter, 2)} m / ${formatNumber(ft, 2)} ft`;
}

// 为所有输入框添加输入事件监听
Object.keys(inputElements).forEach(unit => {
    inputElements[unit].addEventListener('input', function() {
        // 获取输入值 - 允许0值
        const value = this.value.trim() === '' ? null : parseFloat(this.value);
        // 更新其他单位
        updateUnits(unit, value);
    });
});

// 复制功能
function copyToClipboard(text, unitName = '') {
    // 检查是否有内容可复制
    if (!text && text !== '0') {
        showToast('没有可复制的内容', false);
        return;
    }
    
    // 创建临时textarea元素用于复制
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed'; // 确保不会影响页面布局
    document.body.appendChild(textarea);
    
    try {
        // 选择文本并复制
        textarea.select();
        textarea.setSelectionRange(0, text.length); // 移动设备兼容
        
        // 执行复制命令
        const successful = document.execCommand('copy');
        
        if (successful) {
            const message = unitName ? `${unitName}数值复制成功！` : '复制成功！';
            showToast(message, true);
        } else {
            // 降级方案：使用clipboard API
            navigator.clipboard.writeText(text)
                .then(() => {
                    const message = unitName ? `${unitName}数值复制成功！` : '复制成功！';
                    showToast(message, true);
                })
                .catch(() => showToast('复制失败，请手动复制', false));
        }
    } catch (err) {
        showToast('复制失败，请手动复制', false);
        console.error('复制失败:', err);
    } finally {
        // 清理临时元素
        document.body.removeChild(textarea);
    }
}

// 显示提示消息
function showToast(message, isSuccess) {
    toastMessage.textContent = message;
    
    // 设置图标和样式
    if (isSuccess) {
        toastIcon.className = 'fa fa-check-circle mr-2 text-green-400';
        copyToast.className = 'fixed bottom-5 right-5 bg-dark text-white px-4 py-2 rounded-lg shadow-lg transform translate-y-0 opacity-100 transition-all duration-300 flex items-center';
    } else {
        toastIcon.className = 'fa fa-exclamation-circle mr-2 text-yellow-400';
        copyToast.className = 'fixed bottom-5 right-5 bg-dark text-white px-4 py-2 rounded-lg shadow-lg transform translate-y-0 opacity-100 transition-all duration-300 flex items-center';
    }
    
    // 3秒后隐藏提示
    setTimeout(() => {
        copyToast.className = 'fixed bottom-5 right-5 px-4 py-2 rounded-lg shadow-lg transform translate-y-20 opacity-0 transition-all duration-300 flex items-center';
    }, 3000);
}

// 绑定特殊格式复制按钮事件
copyButtons.cmIn.addEventListener('click', function() {
    const text = displays.cmIn.value.replace(/\s+/g, '');
    copyToClipboard(text);
});

copyButtons.mFt.addEventListener('click', function() {
    const text = displays.mFt.value.replace(/\s+/g, '');
    copyToClipboard(text);
});

// 绑定每个单位的复制按钮事件
copyButtons.unitButtons.forEach(button => {
    button.addEventListener('click', function() {
        const targetId = this.getAttribute('data-target');
        const inputElement = document.getElementById(targetId);
        if (inputElement) {
            // 获取单位名称（首字母大写）
            const unitName = targetId.charAt(0).toUpperCase() + targetId.slice(1);
            copyToClipboard(inputElement.value, unitName);
        }
    });
});

// 清空功能
resetButton.addEventListener('click', function() {
    // 清空所有输入框
    Object.values(inputElements).forEach(input => {
        input.value = '';
    });
    
    // 清空展示框
    Object.values(displays).forEach(display => {
        display.value = '';
    });
    
    // 添加按钮点击反馈动画
    this.classList.add('scale-95');
    setTimeout(() => {
        this.classList.remove('scale-95');
    }, 200);
});

// 添加输入框获取焦点时的动画效果
Object.values(inputElements).forEach(input => {
    input.addEventListener('focus', function() {
        this.parentElement.classList.add('scale-[1.01]');
        this.parentElement.style.transition = 'transform 0.2s ease';
    });
    
    input.addEventListener('blur', function() {
        this.parentElement.classList.remove('scale-[1.01]');
    });
});
