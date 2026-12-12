const toggle=document.querySelector('.menu-toggle');
const nav=document.querySelector('#navigation');
function closeMenu(){nav?.classList.remove('is-open');toggle?.setAttribute('aria-expanded','false');document.body.classList.remove('menu-open');}
toggle?.addEventListener('click',()=>{const open=toggle.getAttribute('aria-expanded')!=='true';toggle.setAttribute('aria-expanded',String(open));nav.classList.toggle('is-open',open);document.body.classList.toggle('menu-open',open);});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&toggle?.getAttribute('aria-expanded')==='true'){closeMenu();toggle.focus();}});
nav?.addEventListener('click',e=>{if(e.target.closest('a'))closeMenu();});
window.matchMedia('(min-width: 961px)').addEventListener('change',e=>{if(e.matches)closeMenu();});

document.querySelectorAll('[data-service-matrix]').forEach(matrix=>{
 const filters=matrix.querySelectorAll('[data-service-filter]');
 const cards=matrix.querySelectorAll('[data-service-categories]');
 const status=matrix.querySelector('[data-service-count]');
 filters.forEach(button=>button.addEventListener('click',()=>{
  const selected=button.dataset.serviceFilter;
  filters.forEach(filter=>filter.setAttribute('aria-pressed',String(filter===button)));
  let count=0;
  cards.forEach(card=>{
   const visible=selected==='all'||card.dataset.serviceCategories.split(/\s+/).includes(selected);
   card.hidden=!visible;if(visible)count++;
  });
  status.textContent=selected==='all'?`Showing all ${count} services.`:`Showing ${count} services for ${button.textContent.trim()}.`;
 }));
});

const form=document.querySelector('#enquiry-form');
if(form){
 const params=new URLSearchParams(location.search);
 for(const key of ['audience','borough']){const input=form.elements[key],value=params.get(key);if(value&&Array.from(input.options).some(o=>o.value===value))input.value=value;}
 const serviceSelections={'send-education-transport':'SEND & education transport','passenger-assistants':'Passenger assistant provision','childrens-social-care-transport':'Children’s social care transport','adult-older-people-transport':'Adult & older people’s transport','day-centres-respite-clinical-appointments':'Day centres, respite & appointments','subcontracting-partnerships':'Commissioning or partnership'};
 if(serviceSelections[params.get('service')])form.elements.service.value=serviceSelections[params.get('service')];
 const status=document.querySelector('#form-status'),submit=form.querySelector('[type=submit]'),fallback=document.querySelector('.email-fallback');
 const makeData=()=>Object.fromEntries(new FormData(form));
 const enquiryText=d=>`Truebridge website enquiry\n\nName: ${d.name}\nEmail: ${d.email}\nOrganisation: ${d.organisation||'Not supplied'}\nEnquirer type: ${d.audience}\nService: ${d.service}\nBorough: ${d.borough||'Not supplied'}\n\n${d.message}`;
 function showFallback(d){fallback.hidden=false;document.querySelector('#email-fallback').href='mailto:info@truebridgecare.co.uk?subject='+encodeURIComponent('Website enquiry: '+d.service)+'&body='+encodeURIComponent(enquiryText(d));}
 document.querySelector('#download-enquiry').addEventListener('click',()=>{const blob=new Blob([enquiryText(makeData())],{type:'text/plain;charset=utf-8'}),link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download='truebridge-enquiry.txt';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);});
 const newKey=()=>typeof crypto.randomUUID==='function'?crypto.randomUUID():Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('').replace(/(.{8})(.{4})(.{4})(.{4})(.{12})/,'$1-$2-$3-$4-$5');
 let submissionKey=newKey();
 form.addEventListener('submit',async e=>{
  e.preventDefault();if(!form.reportValidity())return;
  submit.disabled=true;submit.textContent='Sending…';status.className='';status.textContent='Sending your enquiry securely…';fallback.hidden=true;
  const data=makeData();
  try{
   if(location.protocol==='file:')throw new Error('This downloaded copy cannot send online enquiries.');
   const response=await fetch('https://truebridge-care-support.syed-ali-buk-0852.chatgpt.site/api/enquiries',{method:'POST',headers:{'Content-Type':'application/json','Idempotency-Key':submissionKey},body:JSON.stringify(data)});
   const result=await response.json();
   if(!response.ok)throw new Error(result.error||'We could not send your enquiry.');
   status.replaceChildren();const h=document.createElement('h3');h.textContent='Your enquiry has been received.';const p=document.createElement('p');p.textContent='Reference: '+result.reference+'. Keep this reference if you contact us about your enquiry. This does not confirm a booking.';status.append(h,p);
   if(!result.notified){h.textContent='Your enquiry has been saved, but email delivery was not confirmed.';const note=document.createElement('p');note.textContent='Please use the email button below to send it directly to info@truebridgecare.co.uk. Your message is kept here so you do not have to type it again.';status.append(note);showFallback(data);}
   else{h.textContent='Your enquiry has been sent to Truebridge.';const p2=document.createElement('p');p2.textContent='The email service accepted your message for info@truebridgecare.co.uk. If you need to add anything, email us with your reference number.';status.append(p2);}
    const confirmation=document.createElement('p');confirmation.textContent=result.confirmationSent?'A confirmation email with your reference has also been sent to the email address you provided.':'Keep your reference above. We could not confirm delivery of an automatic confirmation email to your address.';status.append(confirmation);
    submissionKey=newKey();submit.textContent='Send another enquiry';
  }catch(err){status.className='error';status.textContent=err.message+' Your enquiry has not been confirmed. You can open an email draft or save a text copy below.';showFallback(data);submit.textContent='Try again';}
  finally{submit.disabled=false;status.focus();}
 });
}
