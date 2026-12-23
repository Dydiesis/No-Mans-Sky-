import json,os
p=os.path.dirname(__file__)+'/assets/'
text="""PossShipyard • progetto indipendente, non affiliato a Hello Games. No Man’s Sky e i nomi di gioco appartengono ai rispettivi titolari.
Proiezioni 2D realizzate da modelli della comunità.
Modelli e punti di aggancio: Charlie Banks / DJMonkey, github.com/djmonkeyuk/nms-base-builder (MIT).
Catalogo e localizzazione italiana: github.com/vectorcmdr/NMSE (AGPL v3).
Dati integrativi di posizionamento: github.com/mrcook1e-ai/keel-shipyard, assets/corvette_snaps.json, dati di gioco 7.15.2.1.
Proiezioni serie AB e LAN_B: github.com/xX-Charon-Xx/charon_forge (GPL v3).
Sorgenti e istruzioni di generazione: https://github.com/Dydiesis/No-Mans-Sky-
"""
open(p+'credits.js','w').write('const credits='+json.dumps(text+'\n'+'\n'.join(open(f).read() for f in ['license','gpl','nmlic']))+';')
