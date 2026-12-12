const complaintForm=document.querySelector('#complaint-form');
if(complaintForm){
 const status=document.querySelector('#complaint-status'),submit=complaintForm.querySelector('[type=submit]'),fallback=document.querySelector('#complaint-fallback');
 const makeData=()=>Object.fromEntries(new FormData(complaintForm));
 const key=typeof crypto.randomUUID==='function'?crypto.randomUUID():Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('').replace(/(.{8})(.{4})(.{4})(.{4})(.{12})/,'$1-$2-$3-$4-$5');let reference='';
 const text=d=>`Truebridge complaint\n\nReference: ${reference||'Not yet issued'}\nName: ${d.name}\nEmail: ${d.email}\nPhone: ${d.phone||'Not supplied'}\nCategory: ${d.category}\nIncident date: ${d.incidentDate||'Not known'}\nIncident time (UK local): ${d.incidentTime||'Not known'}\nJourney reference: ${d.journeyReference||'Not supplied'}\nRoute/location: ${d.location||'Not supplied'}\nStaff/vehicle: ${d.staffDetails||'Not supplied'}\n\n${d.details}\n\nRequested resolution: ${d.outcome||'Not supplied'}`;
 function showFallback(d){fallback.hidden=false;document.querySelector('#complaint-email-fallback').href='mailto:complaints@truebridgecare.co.uk?subject='+encodeURIComponent('Service complaint'+(reference?' '+reference:''))+'&body='+encodeURIComponent(text(d));}
 document.querySelector('#download-complaint').addEventListener('click',()=>{const blob=new Blob([text(makeData())],{type:'text/plain;charset=utf-8'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='truebridge-complaint.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);});
 complaintForm.addEventListener('submit',async event=>{
  event.preventDefault();if(!complaintForm.reportValidity())return;
  submit.disabled=true;submit.textContent='Submitting…';status.className='';status.textContent='Submitting your complaint securely…';fallback.hidden=true;
  const d=makeData();
  try{
   if(location.protocol==='file:')throw new Error('This downloaded copy cannot submit complaints online. Use the live complaints page or email us.');
   const response=await fetch('https://truebridge-care-support.syed-ali-buk-0852.chatgpt.site/api/complaints',{method:'POST',headers:{'Content-Type':'application/json','Idempotency-Key':key},body:JSON.stringify(d)});
   const result=await response.json();if(!response.ok)throw new Error(result.error||'We could not submit your complaint.');
   reference=result.reference;status.replaceChildren();
   const h=document.createElement('h3');h.textContent=result.notified?'Your complaint has been received.':'Your complaint has been saved, but email delivery was not confirmed.';
   const p=document.createElement('p');p.textContent='Your complaint reference: '+reference+'. Keep this for any follow-up.';
   const confirmation=document.createElement('p');confirmation.textContent=result.confirmationSent?'An acknowledgement with your complaint reference has been sent to your email address. Please check your spam folder if needed.':'We could not confirm delivery of your acknowledgement email. Keep the reference above and contact complaints@truebridgecare.co.uk if you need to follow up.';
   status.append(h,p,confirmation);
   if(!result.notified){const note=document.createElement('p');note.textContent='Please also email complaints@truebridgecare.co.uk with your reference using the option below.';status.append(note);showFallback(d);}
   submit.textContent='Complaint submitted';
  }catch(error){status.className='error';status.textContent=error.message+' Receipt has not been confirmed. Your details remain in the form.';showFallback(d);submit.textContent='Try again';submit.disabled=false;}
  finally{status.focus();}
 });
}
