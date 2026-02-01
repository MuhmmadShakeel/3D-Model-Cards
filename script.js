(function(){
  const screen = document.getElementById('screen');
  const buttons = document.querySelectorAll('.btn');
  let expression = '';

  function updateScreen(text){
    screen.textContent = text || '0';
  }

  function inputChar(ch){
    // Replace × ÷ with * /
    ch = ch.replace('×','*').replace('÷','/');
    
    // Prevent multiple decimals
    if(ch === '.'){
      const parts = expression.split(/[+\-*/^()]/);
      const last = parts[parts.length-1];
      if(last.includes('.')) return;
      if(last === '') ch = '0.';
    }

    // Prevent multiple operators
    if(/[+\-*/^]/.test(ch)){
      if(expression === '' && ch !== '-') return;
      if(/[+\-*/^]$/.test(expression)){
        expression = expression.replace(/[+\-*/^]+$/, ch);
        updateScreen(expression);
        return;
      }
    }

    expression += ch;
    updateScreen(expression);
  }

  function allClear(){ expression = ''; updateScreen('0'); }
  function clearEntry(){ expression = ''; updateScreen('0'); }
  function backspace(){ expression = expression.slice(0,-1); updateScreen(expression || '0'); }

  function invertSign(){
    try{
      expression = expression.replace(/(\d+\.?\d*)$/, (num) => num.startsWith('-') ? num.slice(1) : '-' + num);
      updateScreen(expression);
    }catch(e){}
  }

  function calculate(){
    if(!expression) return;
    try{
      // Replace ^ with Math.pow
      let expr = expression.replace(/\^/g, '**')
                           .replace(/π/g, 'Math.PI')
                           .replace(/e/g, 'Math.E')
                           .replace(/sin\(/g, 'Math.sin(')
                           .replace(/cos\(/g, 'Math.cos(')
                           .replace(/tan\(/g, 'Math.tan(')
                           .replace(/log\(/g, 'Math.log10(')
                           .replace(/ln\(/g, 'Math.log(')
                           .replace(/sqrt\(/g, 'Math.sqrt(');
      let result = eval(expr);
      if(result === Infinity || result === -Infinity || isNaN(result)) throw new Error();
      expression = String(result);
      updateScreen(expression);
    }catch(e){
      updateScreen('Error');
      expression = '';
    }
  }

  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      const val = btn.dataset.value;
      const action = btn.dataset.action;
      if(action){
        if(action === 'all-clear') allClear();
        else if(action === 'clear') clearEntry();
        else if(action === 'back') backspace();
        else if(action === 'plus-minus') invertSign();
        else if(action === 'equals') calculate();
        else if(action === 'func' && val) inputChar(val);
        else if(action === 'power' && val) inputChar(val);
      } else if(val){
        inputChar(val);
      }
      btn.blur();
    });
  });

  // Keyboard support
  window.addEventListener('keydown', (e)=>{
    const key = e.key;
    if((/^[0-9]$/).test(key) || key === '.') { inputChar(key); e.preventDefault(); return; }
    if(key === 'Enter' || key === '='){ calculate(); e.preventDefault(); return; }
    if(key === 'Backspace'){ backspace(); e.preventDefault(); return; }
    if(key === 'Escape'){ allClear(); e.preventDefault(); return; }
    if(['+','-','*','/','(',')','^'].includes(key)){ inputChar(key); e.preventDefault(); return; }
  });

  updateScreen('0');
})();
