// Sends a form to this website's own server, which passes it on to us. Nothing is stored in the browser.
// If it cannot be sent, the page says so, keeps what was typed and offers the same message ready in the person's own email.
const sendForm=async(form,data,say,thanks)=>{const b=form.querySelector('button.btn'),trap=form.querySelector('[name=trap]');if(b.disabled)return;b.disabled=true;say('Sending…');
let ok=false;try{const r=await fetch('/api/forms',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({...data,trap:trap.value}),signal:AbortSignal.timeout(15000)});ok=r.ok}catch{}
b.disabled=false;if(ok){form.reset();return say(thanks)}
say('Sorry, this was not sent. ');const a=document.createElement('a'),body=encodeURIComponent((data.message||'Please send me the sample report.').trim()+'\n\n'+data.name.trim());
// some email programs refuse a very long link: then the email opens empty, and the text is still on the page to copy
a.href='mailto:hello@thediligence.app?subject='+encodeURIComponent(data.form==='sample'?'Sample report':'A message from the website')+(body.length<1800?'&body='+body:'');a.textContent='Send it by email';form.querySelector('[role=status]').append(a,', or write to hello@thediligence.app.')};
