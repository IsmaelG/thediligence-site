// Sends a form to this website's own server, which passes it on to us. Nothing is stored in the browser.
// If it cannot be sent, the page says so, keeps what was typed and gives our email address.
const sendForm=async(form,data,say,thanks)=>{const b=form.querySelector('button.btn'),trap=form.querySelector('[name=trap]');if(b.disabled)return;b.disabled=true;say('Sending…');
let ok=false;try{const r=await fetch('/api/forms',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({...data,trap:trap.value}),signal:AbortSignal.timeout(15000)});ok=r.ok}catch{}
b.disabled=false;if(ok){form.reset();say(thanks)}else say('Sorry, this was not sent. Please write to us at hello@thediligence.app.')};
