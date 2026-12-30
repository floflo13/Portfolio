export async function submitContact(form:HTMLFormElement,status:HTMLElement|null){
  const button=form.querySelector<HTMLButtonElement>('button[type=submit]')
  if(!button||button.disabled||!status)return
  const fields=new FormData(form)
  if(fields.get('website'))return
  const body=new URLSearchParams()
  fields.forEach((value,key)=>body.set(key,String(value)))
  const subject=form.querySelector<HTMLSelectElement>('[name=objet]')
  if(subject)body.set('objet',subject.selectedOptions[0].text)
  button.disabled=true
  status.dataset.contactStatus='sending'
  status.textContent='Envoi en cours…'
  try{
    const response=await fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:body.toString()})
    if(!response.ok||/id=["']root["']/.test(await response.text()))throw new Error('Unconfirmed submission')
    status.dataset.contactStatus='ok'
    status.textContent='Merci, votre message a bien été transmis.'
    form.reset()
  }catch{
    status.dataset.contactStatus='error'
    status.textContent='Envoi non confirmé. Votre texte est conservé. Vous pouvez aussi m’écrire à flo.guill@gmail.com.'
  }finally{button.disabled=false}
}
