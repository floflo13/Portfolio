from pathlib import Path
import re,base64,json,zipfile
import sys
folder=Path(sys.argv[1])
assets=folder/'src'
def read(n):return (assets/n).read_text('utf-8')
def b64(n):return base64.b64encode((assets/n).read_bytes()).decode()
out=Path('public/suivi')
out.mkdir(exist_ok=True)
with zipfile.ZipFile(next(folder.parent.glob('ADD-Lons-V34*SEO.zip'))) as z:
 Path('public/images/add-lons.png').write_bytes(z.read('logo-eglise.png'))
html=read('shell.html')
html=re.sub('Direction pastorale.*?</div>', 'Démonstration · Données fictives</div>',html)
html=html.replace("connect-src 'self'; frame-src 'self'", "connect-src 'none'; frame-src 'none'").replace('Instantané agrégé','Données fictives')
html=re.sub('<button class="pdf-button".*?</button>', '<a style="color:inherit;font-size:13px" href="/#lab">Retour au portfolio</a>',html)
html=re.sub('<dialog id="sourceDialog".*?</dialog>','',html,flags=re.S)
# Only parse measure metadata from the model
model=folder.parent/'Pilotage_Eglise.SemanticModel/definition/tables/_Mesures.tmdl'
definitions = re.split(r"^\s*measure ('[^']+'|\S+)\s*=\s*", model.read_text('utf-8-sig'), flags=re.M)
catalog=[]
for name,definition in zip(definitions[1::2],definitions[2::2]):
 label=name.strip("'")
 group=re.search(r'^\s*displayFolder: (.+)$', definition, re.M)
 fmt=re.search(r'^\s*formatString: (.+)$', definition, re.M)
 catalog.append(dict(name=label,group=group[1] if group else 'Pilotage',format=fmt[1] if fmt else ''))
app=read('app.js')
def cut(start,end,by=''):
 global app
 i=app.index(start);app=app[:i]+by+app[app.index(end,i):]
cut("const connected=","const hostedConnected","const connected=false;\n")
cut('function pastoralDrivePanel','function latestVisit','const cloudSync=null;\n')
cut('const pickerAvailable','function rememberHeatmap')
cut("  if(action?.startsWith('roll-')","  if(['filter-mode'")
cut("    case 'source':","    case 'measures':")
cut("    case 'forget':","    case 'theme':")
cut("$('file').addEventListener","let frameId;")
cut("  if(page===5&&renderedPage", "  const nextPastoral", """  $('body').innerHTML=[()=>summary(list,groups,calendar),()=>attendance(list,projected,calendar),()=>faithful(groups),individual,baptisms,()=>quality(calendar)][page]();
""")
cut('  const nextPastoral','  if(navigation')
cut("  $('footSource').textContent","  if(animateNumbers)", "  $('footSource').textContent='Données fictives · Simulation au 30 décembre 2026';\n")
app=app.split('if(connected)refreshPrimary();')[0]
app=app.replace("'Faire l’appel','Data'","'Qualité des données'").replace("'Appel','Data'","'Qualité'").replace("const local=()=>data!==snapshot","const local=()=>true").replace('names=false','names=true').replace('+dataDocumentsPanel(who)','').replace('i===5?rollIcon:icon(i===6?5:i)','icon(i)')
app=re.sub(r'  if\(\[.roll.*?\n','',app)
app=app.replace('render();showVerse();',"""pages.length=6;short.length=6;subs[5]='Complétude des pointages et cohérence des fiches.';
render();showVerse();""")
data=read('data.js').split('\n};')[0]+'\n};\n'
sim="""
const dataPersonLabel=id=>names?data.people.find(p=>p.id===id)?.name:'Fiche '+id
const sample=Object.fromEntries(['groups',...Object.keys(dataKinds)].map(k=>[k,[]]))
const first='Lina Jade Malo Jules Abel Inès Louise Noé Léon Maël Éva Milo Léa Nora Élias Iris Sacha Léo'.split(' ')
const last='Azur Aurore Boréal Corail Dune Érable Lagon Opale Rivage Sable'.split(' ')
for(let i=0;i<180;i++){
 const id='demo'+i,given=first[i%18],surname=last[Math.floor(i/18)],cat=i%5?'Adulte':'Enfant',status=i%29?'Actif':'Inactif'
 const birthDate=(cat==='Adulte'?1948+(i*13)%58:2011+i%13)+'-0'+(1+i%9)+'-12'
 sample.people.push({id,given,surname,name:given+' '+surname,cat,birthDate,status})
 sample.periods.push({pid:id,start:'2025-01-01',check:'OK'})
 if(i%6===1&&cat==='Adulte'&&i<176){
  const start=shift('2025-11-01',Math.round(i*2.35)),course='c'+i,done=shift(start,56),finished=done<=today
  sample.courses.push({id:course,pid:id,start,status:finished?'Terminées':'En cours',end:finished?done:''})
  for(let j=0;j<7;j++){const date=shift(start,j*7);if(date<=today)sample.sessions.push({course,date,state:'Présent'})}
  sample.baptisms.push({pid:id,status:finished?'Réalisé':'Programmé',done:finished?done:'',planned:done})
 }
 if(i%4===0)sample.actions.push({pid:id,date:shift(today,i%24-14),kind:'Organiser une visite',status:i%24<14?'Réalisé':'À faire'})
}
for(const cat of ['Adulte','Enfant'])for(const status of ['Actif','Inactif'])sample.groups.push({cat,status,n:sample.people.filter(p=>p.cat===cat&&p.status===status).length})
const preset=[42,96,55,115,48,104,64,126,56,117,58,136,62,128,59,121,73,134,63,149,72,127,81,172,68,156]
for(let i=0;i<735;i++){
 const date=shift('2025-01-01',i),day=asDate(date).getUTCDay()
 if(day!==0&&day!==5)continue
 const type=day?'Vendredi':'Dimanche',id='m'+i
 if(date>today){sample.meetings.push({date,id,type,status:'Prévue'});continue}
 const total=(date>='2026-01'&&date<'2026-04'?preset.shift():Math.round((day?48:117)+i*.033+12*Math.sin(i*.22)+9*Math.cos(i*.05)))
 const visitors=2+i%8
 let adults=0,kids=0
 sample.people.forEach((p,j)=>{
   const rank=(j*71+i*13)%180
   const state=rank<total?'P':rank%31===0?'NR':rank%7===1?'J':'A'
   if(state==='P'){if(p.cat==='Adulte')adults++;else kids++}
   sample.points.push({mid:id,pid:p.id,date,type,state})
 })
 sample.meetings.push({id,date,type,total,visitors,adults,kids,status:'Validée'})
}
"""
app=app.replace("Math.min(1,(t-start)/420)","Math.max(0,Math.min(1,(t-start)/420))")
app=app.replace('let data=snapshot',sim+'\nlet data=sample')
style='\n'.join(read(n+'.css') for n in ('style','theme','glass','interface')).replace('<!--BACKGROUND-->',b64('bible-background.webp'))+"""
#dock{grid-template-columns:repeat(6,minmax(0,1fr))!important}
button[data-act=source],.pdf-button,.toprefresh{display:none!important}
#localstatus{font-weight:700}
@media(max-width:680px){.topacts a{font-size:11px!important;max-width:65px}.brand-pastors{display:block!important;font-size:10px!important}}
"""
parts=dict(STYLE=style,LOGO=b64('logo.png'),MODEL=read('model.js').replace('2026-12-11','2025-01-01').replace(read('model.js').splitlines()[1],"const parisToday=()=> '2026-12-30';"),MEASURES=read('measures.js').replace('v9.change==null','v9?.change==null'),SNAP='{}',CATALOG=json.dumps(catalog),CHARTS=read('charts.js'),TIMELINE=read('timeline.js'),PEOPLE_UI=read('people-ui.js').replace("a.id.localeCompare(b.id));","a.id.localeCompare(b.id)).slice(-12);").replace("Carte thermique des présences","Présences · 12 dernières réunions de la sélection"),READER='',ROLLCALL='',REPORT='',DATA=data,APP=app)
for key,val in parts.items():html=html.replace('<!--'+key+'-->',val)
print(len(catalog),len(html),[l[:105] for l in html.splitlines() if re.search('Soria|Fontana|fetch\\(|/api/|https://|localStorage|<!--',l)][:12])
(out/'index.html').write_text(html.replace('—','-').replace('–','-'),encoding='utf-8')

