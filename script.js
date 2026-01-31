// Calculator logic with keyboard support and input sanitization
(function(){
  const screen = document.getElementById('screen');
  const buttons = document.querySelectorAll('.btn');
  let expression = '';
  let lastResult = null;

  function updateScreen(text){
    screen.textContent = text || '0';
  }

  function inputChar(ch){
    // Prevent multiple operators in a row (except minus for negative numbers)
    if(/[+\-*/]/.test(ch)){
      if(expression === '' && ch !== '-') return;
      if(/[+\-*/]$/.test(expression)){
        expression = expression.replace(/[+\-*/]+$/, ch);
        updateScreen(expression);
        return;
      }
    }

    // Prevent multiple decimals in a number segment
    if(ch === '.'){
      const parts = expression.split(/[+\-*/]/);
      const last = parts[parts.length - 1];
      if(last.includes('.')) return;
      if(last === '' ) ch = '0.'; // start decimal number with 0.
    }

    expression += ch;
    updateScreen(expression);
  }

  function allClear(){ expression = ''; lastResult = null; updateScreen('0'); }
  function clearEntry(){ expression = ''; updateScreen('0'); }
  function backspace(){ expression = expression.slice(0,-1); updateScreen(expression || '0'); }

  function invertSign(){
    // Try to invert the last number segment
    const parts = expression.split(/([+\-*/])/);
    if(parts.length === 1){
      if(parts[0].startsWith('-')) parts[0] = parts[0].slice(1);
      else parts[0] = '-' + parts[0];
      expression = parts.join('');
      updateScreen(expression);
      return;
    }
    // Find last number token index
    for(let i = parts.length - 1; i >= 0; i--){
      if(!/[+\-*/]/.test(parts[i])){
        if(parts[i].startsWith('-')) parts[i] = parts[i].slice(1);
        else parts[i] = '-' + parts[i];
        break;
      }
    }
    expression = parts.join('');
    updateScreen(expression);
  }

  function calculate(){
    if(!expression) return;
    // Sanitize: allow only digits, operators, decimal and parentheses
    if(!/^[0-9+\-*/().\s]+$/.test(expression)){
      updateScreen('Error'); expression = ''; return;
    }
    try{
      // Evaluate safely by replacing unicode operator characters if used
      const sanitized = expression.replace(/×/g, '*').replace(/÷/g, '/');
      // eslint-disable-next-line no-eval
      const result = eval(sanitized);
      if(result === Infinity || result === -Infinity || Number.isNaN(result)){
        updateScreen('Error'); expression = ''; return;
      }
      lastResult = String(result);
      updateScreen(lastResult);
      expression = lastResult;
    }catch(e){
      updateScreen('Error'); expression = '';
    }
  }

  // Button handling
  buttons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      const val = btn.dataset.value;
      const action = btn.dataset.action;
      if(action){
        if(action === 'all-clear') allClear();
        else if(action === 'clear') clearEntry();
        else if(action === 'back') backspace();
        else if(action === 'plus-minus') invertSign();
        else if(action === 'equals') calculate();
      } else if(val){
        inputChar(val);
      }
      btn.blur();
    });
  });

  // Keyboard support
  window.addEventListener('keydown', (e) => {
    const key = e.key;
    if((/^[0-9]$/.test(key)) || key === '.'){
      inputChar(key);
      e.preventDefault();
      return;
    }
    if(key === 'Enter' || key === '='){
      calculate(); e.preventDefault(); return;
    }
    if(key === 'Backspace') { backspace(); e.preventDefault(); return; }
    if(key === 'Escape') { allClear(); e.preventDefault(); return; }
    if(key === '+' || key === '-' || key === '*' || key === '/'){
      inputChar(key); e.preventDefault(); return;
    }
  });

  // Initialize
  updateScreen('0');
})();