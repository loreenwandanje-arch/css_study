(function(){
  const displayEl = document.querySelector('.display');
  const buttons = Array.from(document.querySelectorAll('.btn'));
  let expression = '';

  function updateDisplay(v){
    displayEl.textContent = v === '' ? '0' : v;
  }

  function cleanExpression(expr){
    return expr.replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-');
  }

  function evaluateExpression(expr){
    const safe = cleanExpression(expr).replace(/%/g, '/100');
    if(/[^0-9+\-*/(). %]/.test(safe)) return 'Error';
    try{
      // eslint-disable-next-line no-new-func
      const result = Function('"use strict"; return (' + safe + ')')();
      if(!isFinite(result)) return 'Error';
      return Number.parseFloat(result.toFixed(10)).toString();
    }catch(e){
      return 'Error';
    }
  }

  function appendValue(val){
    if(val === '.'){
      // prevent multiple decimals in the current number segment
      const parts = expression.split(/[-+*/]/);
      const last = parts[parts.length-1];
      if(last.includes('.')) return;
    }
    if(/[+\-*/]/.test(val)){
      if(expression === '' && val !== '-') return; // don't start with operator except minus
      if(/[+\-*/]$/.test(expression)){
        // replace trailing operator
        expression = expression.slice(0,-1) + val;
        updateDisplay(expression);
        return;
      }
    }
    expression += val;
    updateDisplay(expression);
  }

  function clearAll(){ expression = ''; updateDisplay(''); }
  function backspace(){ expression = expression.slice(0,-1); updateDisplay(expression); }
  function compute(){
    if(expression === '') return;
    const result = evaluateExpression(expression);
    expression = result === 'Error' ? '' : result;
    updateDisplay(result);
  }

  buttons.forEach(btn => {
    btn.addEventListener('click', ()=>{
      const v = btn.dataset.value;
      if(v === 'C'){ clearAll(); return; }
      if(v === 'DEL'){ backspace(); return; }
      if(v === '='){ compute(); return; }
      appendValue(v);
    });
  });

  // keyboard support
  window.addEventListener('keydown', e=>{
    if(e.key === 'Enter') { e.preventDefault(); compute(); return; }
    if(e.key === 'Backspace'){ e.preventDefault(); backspace(); return; }
    if(e.key === 'Escape'){ clearAll(); return; }
    const allowed = '0123456789.+-*/%()';
    if(allowed.includes(e.key)){
      e.preventDefault(); appendValue(e.key);
    }
  });
})();