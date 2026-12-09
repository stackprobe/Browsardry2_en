'use strict';
(() => {
  const W=Browsardry, game=new W.Adventure(), $=id=>document.getElementById(id);
  const MODERATE_ENCOUNTER_PERCENT = 5;
  const LOW_ENCOUNTER_PERCENT = 1.5;
  const defeatDuration=850;
  const presenceLabels={high:'Enemies nearby',moderate:'Fewer enemies nearby',low:'Few enemies nearby'};
  const ctx=$('view').getContext('2d'), titleCtx=$('title-canvas').getContext('2d'), mapCtx=$('map').getContext('2d');
  // This game's records are independent of all older save keys.
  const cookieName='browsardry2_save',storageName='browsardry2en_save',backupName='browsardry2en_save_backup';
  let hpRecovery=null, debugInput='', debugBadgeClicks=0;
  let ending=null, endingDeclined=false;
  let title=true, started=false, mapOpen=false, lastFocus=null, toastTimer, frame=0, selection=0, actions=[], motion=null, bufferedMove=null, encounter=null, defeat=null, placeTransition=null, conversation=null, conversationPage=0, portraitFade=null, notice=null, levelUpUntil=0, levelUpAt=0;
  const directionKeys={w:'forward',arrowup:'forward',s:'around',arrowdown:'around',a:'left',arrowleft:'left',d:'right',arrowright:'right'};
  const actionKeyNames=new Set(['w','s','a','d','arrowup','arrowdown','arrowleft','arrowright',' ','enter','1','2','3','4','5','6','7','8','9','e','r','p']);
  // Keep only the title or current town's images, sharing each path across roles and enemies.
  const titleImage='./assets/scenery/title.png',images=new Map();
  const imageRetryDelays=[1000,2000,4000];
  let imageScope=null;
  function cropSprite(asset){
    const img=asset.img,c=document.createElement('canvas');
    try{
      c.width=img.naturalWidth;c.height=img.naturalHeight;
      const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0);
      const data=g.getImageData(0,0,c.width,c.height).data;
      let x0=c.width,y0=c.height,x1=-1,y1=-1;
      for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(data[(y*c.width+x)*4+3]>5){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
      if(x1>=0)asset.crop=[x0,y0,x1-x0+1,y1-y0+1];
    }catch{}finally{c.width=0;c.height=0;}
  }
  function syncImages(){
    const scope=title?'title':`${game.s.town}:${conversation?.id||''}`;
    if(scope===imageScope)return;
    imageScope=scope;
    const needed=new Set(title?[titleImage]:[game.town.image]),spritePaths=new Set();
    if(!title){
      if(conversation)needed.add(conversation.image);
      if(conversation?.ending)needed.add(conversation.ending.image);
      if(game.town.travelImage)needed.add(game.town.travelImage);
      for(const facility of Object.values(game.town.facilities))if(facility.image)needed.add(facility.image);
      for(const floor of W.floors)if(floor.town===game.s.town)needed.add(floor.wallTexture);
      for(const enemy of W.enemies)if(enemy.town===game.s.town){needed.add(enemy.image);spritePaths.add(enemy.image);}
    }
    for(const [path,asset] of images)if(!needed.has(path)){
      images.delete(path);clearTimeout(asset.retryTimer);asset.img.onload=null;asset.img.onerror=null;
      asset.ready=false;asset.crop=null;asset.img.removeAttribute('src');
    }
    const pending=[];
    for(const path of needed){
      let asset=images.get(path);
      if(!asset){
        asset={img:new Image(),ready:false,failed:false,crop:null,sprite:spritePaths.has(path),retries:0,retryTimer:null};images.set(path,asset);
        asset.img.onload=()=>{
          if(images.get(path)!==asset)return;
          clearTimeout(asset.retryTimer);asset.retryTimer=null;
          asset.ready=true;asset.failed=false;if(asset.sprite)cropSprite(asset);
          if(title)drawTitle();else draw();
        };
        asset.img.onerror=()=>{
          if(images.get(path)!==asset)return;
          asset.ready=false;
          if(asset.retries===imageRetryDelays.length&&asset.retryTimer===null)asset.failed=true;
          if(asset.retryTimer===null&&asset.retries<imageRetryDelays.length){
            const delay=imageRetryDelays[asset.retries++];
            asset.retryTimer=setTimeout(()=>{
              asset.retryTimer=null;
              if(images.get(path)!==asset)return;
              asset.img.removeAttribute('src');asset.img.src=path;
            },delay);
          }
          if(title)drawTitle();else draw();
        };
        pending.push([path,asset]);
      }else if(spritePaths.has(path)&&!asset.sprite){asset.sprite=true;if(asset.ready)cropSprite(asset);}
    }
    // Install every entry before requests start, including synchronous failure callbacks.
    for(const [path,asset] of pending)asset.img.src=path;
  }
  function readCookie(){const entry=document.cookie.split(';').map(x=>x.trim()).find(x=>x.startsWith(cookieName+'='));return entry?decodeURIComponent(entry.slice(cookieName.length+1)):null;}
  const MESSAGE_CHARACTER_MS=6;
  const messageKeys=new WeakMap(),messageReveals=new Map(),messageSegmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter('en',{granularity:'grapheme'}):null;
  function messageLines(element,lines,scope='',restart=false){
    const key=JSON.stringify([scope,lines]);
    if(!restart&&messageKeys.get(element)===key)return;
    messageKeys.set(element,key);
    messageReveals.delete(element);
    const characters=[],paragraphs=[];
    const instant=document.hidden||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    for(const text of lines){
      const p=document.createElement('p');
      if(instant)p.textContent=text;
      else for(const character of messageSegmenter?Array.from(messageSegmenter.segment(text),part=>part.segment):Array.from(text)){
        const span=document.createElement('span');span.textContent=character;
        span.style.visibility='hidden';p.append(span);characters.push(span);
      }
      paragraphs.push(p);
    }
    // Reserve the full layout, then reveal explicitly instead of animating inline glyphs.
    element.replaceChildren(...paragraphs);
    if(!instant&&characters.length)messageReveals.set(element,{start:performance.now(),shown:0,characters,paragraphs,lines:[...lines]});
  }
  function revealMessages(t){
    for(const [element,reveal] of messageReveals){
      const end=document.hidden?reveal.characters.length:Math.min(reveal.characters.length,Math.floor((t-reveal.start)/MESSAGE_CHARACTER_MS)+1);
      while(reveal.shown<end)reveal.characters[reveal.shown++].style.visibility='visible';
      if(reveal.shown===reveal.characters.length){
        // Leave ordinary text once complete, with no per-character styles or animations.
        reveal.paragraphs.forEach((p,i)=>p.textContent=reveal.lines[i]);
        messageReveals.delete(element);
      }
    }
  }
  function toast(t){messageLines($('toast'),[t],'',true);$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,Math.max(4500,Array.from(t).length*MESSAGE_CHARACTER_MS+2000));}
  function readRecord(){
    const candidates=[];let failed=false;
    try{for(const [key,recovered] of [[storageName,false],[backupName,true]]){const raw=window.localStorage?.getItem(key);if(raw)candidates.push({raw,recovered});}}catch{}
    try{const raw=readCookie();if(raw)candidates.push({raw,recovered:false});}catch{failed=true;}
    for(const candidate of candidates)try{return {...candidate,state:W.decode(candidate.raw)};}catch{failed=true;}
    if(failed)throw Error('Could not load the saved adventure.');return null;
  }
  function save(announce=false){
    if(!started||ending)return false;
    try{
      const raw=W.encode(game.s);let saved=false,existingLocal=false;
      try{const storage=window.localStorage;if(storage){const previous=storage.getItem(storageName);existingLocal=!!(previous||storage.getItem(backupName));if(previous){try{W.decode(previous);storage.setItem(backupName,previous);}catch{}}storage.setItem(storageName,raw);saved=storage.getItem(storageName)===raw;}}catch{}
      if(!saved&&existingLocal)throw Error('Could not write to storage. Your previous save is intact.');
      if(!saved){const value=encodeURIComponent(raw);if(value.length>3600)throw Error('Browser storage is unavailable for this save.');document.cookie=`${cookieName}=${value}; Max-Age=31536000; SameSite=Lax`;if(readCookie()!==raw)throw Error('Browser storage is disabled.');}
      if(announce)toast('Adventure saved.');return true;
    }catch(e){toast('Could not save. '+e.message+(location.protocol==='file:'?' Open the game through a web server.':''));return false;}
  }
  function numberButton(button,index){button.dataset.shortcut=String(index+1);button.setAttribute('aria-keyshortcuts',String(index+1));}
  function chooseNumber(e,buttons){if(!/^[1-9]$/.test(e.key))return false;e.preventDefault();const button=buttons[Number(e.key)-1];if(button&&!button.disabled)button.onclick();return true;}
  function syncTitle(){let record=null;try{record=readRecord();}catch{toast('Could not load the saved adventure. You can start a new one.');}$('continue').hidden=!record;[$('continue'),$('start')].filter(b=>!b.hidden).forEach(numberButton);if(record){const s=record.state;$('continue').querySelector('span').textContent=`Lv.${s.level} · ${W.townById[s.town].name} · ${s.gold}G`;}}
  function modal(heading,body,buttons,kind=''){$('dialog').dataset.kind=kind;lastFocus=document.activeElement;$('dialog-title').textContent=heading;messageLines($('dialog-body'),body,heading,true);$('dialog-buttons').replaceChildren();for(const [index,[text,fn,primary,sub]] of buttons.entries()){const b=document.createElement('button');b.textContent=text;numberButton(b,index);if(sub){const span=document.createElement('span');span.textContent=sub;b.append(span);}if(primary)b.className='primary';b.onclick=()=>{$('dialog').close();if(lastFocus?.isConnected)lastFocus.focus();fn?.();};$('dialog-buttons').append(b);}$('dialog').showModal();}
  function portraitOpacity(){if(!portraitFade)return 1;if(portraitFade.start===null)return 0;const t=Math.min(1,Math.max(0,(performance.now()-portraitFade.start)/portraitFade.duration)),ease=t*t*(3-2*t);return portraitFade.from+(portraitFade.to-portraitFade.from)*ease;}
  function talkDialogue(){if(conversation.ending&&endingDeclined)return [conversation.ending.decline];return !conversation.shop&&game.s.bosses.includes(W.bossKey(W.lastFloor(game.s.town)))?(conversation.afterBossDialogue??conversation.dialogue):conversation.dialogue;}
  function hasNextTalkPage(){return (conversationPage+1)*(conversation.dialoguePageSize??Infinity)<talkDialogue().length;}
  function nextTalkPage(){conversationPage++;selection=0;render();$('commands').children[0]?.focus({preventScroll:true});}
  function talk(guest){conversation=guest;conversationPage=0;endingDeclined=false;portraitFade=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?null:{start:null,from:0,to:1,duration:320};notice=null;selection=0;render();$('commands').children[0]?.focus({preventScroll:true});$('view').scrollIntoView({block:'nearest'});}
  function tavernGuests(){
    const {guests,endingGuest}=game.town.facilities.tavern;
    return game.s.cleared&&endingGuest?[...guests,endingGuest]:guests;
  }
  function declineEnding(){
    endingDeclined=true;conversationPage=0;selection=0;render();$('commands').children[0]?.focus({preventScroll:true});
  }
  function beginEnding(){
    ending={story:conversation.ending,page:0};
    game.s.hp=game.maxHp;
    game.s.mp=game.maxMp;
    portraitFade=null;
    beginPlaceTransition();
    render();
    if(!placeTransition)$('commands').children[0]?.focus({preventScroll:true});
  }
  function nextEndingPage(){
    ending.page++;render();$('commands').children[0]?.focus({preventScroll:true});
  }
  function finishEnding(){
    // The title's visibility handlers must also leave the old record alone.
    started=false;title=true;ending=null;conversation=null;notice=null;
    render();syncTitle();
    ($('continue').hidden?$('start'):$('continue')).focus({preventScroll:true});
  }
  function shopOffer(action){
    if(action==='work'&&!game.canWorkInn)return;
    const owner=game.town.facilities[game.s.facility].owner,s=game.s;
    const values={cost:action==='rest'?`${game.innCost}G`:action==='buy'?`${game.town.potionCost}G`:`1 piece of magic ore and ${game.upgradeCost(action==='weapon')}G`,effect:action==='weapon'?`Attack +6 (${game.power} → ${game.power+6})`:`Defense +6 (${game.defense} → ${game.defense+6})`,count:s.potions};
    const guest={...owner,dialogue:(action==='work'?game.town.facilities.inn.work.offer:owner.offers[action]).map(line=>line.replace(/\{(\w+)\}/g,(_,key)=>values[key])),shop:{action,phase:'confirm'}};
    if(conversation?.id===owner.id){conversation=guest;notice=null;render();$('commands').children[0]?.focus({preventScroll:true});}
    else talk(guest);
  }
  function confirmShop(){
    if(conversation?.shop?.phase!=='confirm')return;
    const action=conversation.shop.action;
    if(action==='work'){
      if(!game.canWorkInn){finishTalk();return;}
      run(()=>{game.workInn(true);conversation.dialogue=game.s.pendingOutcome?[]:[game.log.at(-1)];conversation.shop.phase='result';},null,'work');return;
    }
    const resting=action==='rest'&&game.s.gold>=game.innCost;
    run(()=>{if(action==='weapon'||action==='armor')game.upgrade(action==='weapon');else if(action==='rest')game.rest(true);else game.buyPotion();conversation.dialogue=game.s.pendingOutcome?[]:[game.log.at(-1)];conversation.shop.phase='result';},action==='weapon'||action==='armor'?'upgrade':null,resting);
  }
  function finishTalk(){
    if(!conversation||portraitFade?.to===0)return;
    const opacity=images.get(conversation.image)?.ready?portraitOpacity():0;
    if(opacity<=0||document.hidden||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){closeTalk();return;}
    portraitFade={start:performance.now(),from:opacity,to:0,duration:320*opacity};render();
  }
  function closeTalk(){const index=conversation.shop?(conversation.shop.action==='armor'?1:0):tavernGuests().indexOf(conversation);conversation=null;portraitFade=null;notice=null;selection=Math.max(0,index);render();$('commands').children[selection]?.focus({preventScroll:true});}
  function showMenu(){if(game.s.pendingOutcome||placeTransition||motion||encounter||defeat||portraitFade?.to===0)return;modal('Travel Menu',[`Lv.${game.s.level} · ${game.s.cleared?'Adventure Complete':'Adventure in Progress'} · Autosaves after each action`],[['Resume',null,true],['Save Game',()=>save(true)],['Load Game',()=>modal('Load Game',['Replace your current progress with the saved adventure?'],[['Load',load,true],['Cancel']])],['Save and Return to Title',()=>{save();conversation=null;portraitFade=null;notice=null;clearLevelUp();title=true;render();syncTitle();}] ]);}
  function load(){try{const record=readRecord();if(!record)throw Error('No saved adventure found.');const original=JSON.parse(record.raw),old=Array.isArray(original),relocated=!old&&(original.town!==record.state.town||original.scene!=='town'&&record.state.scene==='town');game.restore(record.state);clearLevelUp();conversation=null;portraitFade=null;notice=null;started=true;title=false;selection=0;if(game.s.pendingOutcome)resumeOutcome();else if(game.s.scene==='battle')beginEncounter();else render();if(save()){if(record.recovered)toast('Adventure restored from the backup save.');else if(old)toast('Legacy save upgraded. Your stats, equipment, and items carried over.');else if(relocated)toast('The world has changed. You have been moved to a safe town with your stats, equipment, and items intact.');}}catch(e){toast('Could not load. '+e.message);}}
  function start(){clearLevelUp();game.newGame();conversation=null;portraitFade=null;notice=null;started=true;title=false;selection=0;save();render();}
  $('start').onclick=()=>{let hasRecord=started;try{hasRecord=hasRecord||!!readRecord();}catch{hasRecord=true;}if(hasRecord)modal('New Adventure',['Start over and overwrite your saved adventure?'],[['New Game',start,true],['Cancel']]);else start();};
  $('continue').onclick=load;$('menu').onclick=showMenu;
  function updateMapToggleLabel(){$('map-toggle').textContent=(game.s.scene==='dungeon'?'9: ':'')+(mapOpen?'Close Map':'Local Map');}
  $('map-toggle').onclick=()=>{if(game.s.pendingOutcome||placeTransition||motion||encounter||defeat||portraitFade?.to===0)return;mapOpen=!mapOpen;$('map').hidden=!mapOpen;updateMapToggleLabel();};
  const fullMap=$('full-map'),mapScroll=$('full-map-scroll');
  let mapDrag=null,mapDragged=false,mapBodyOverflow='';
  function closeFullMap(){if(fullMap.open)fullMap.close();}
  $('map').setAttribute('role','button');
  $('map').setAttribute('tabindex','0');
  $('map').setAttribute('aria-label','Explored map near your location. Tap for the full map.');
  $('map').onclick=()=>{
    if(placeTransition||motion||encounter||defeat||!mapOpen)return;
    const canvas=$('full-map-canvas'),{width,height}=W.dimensions[game.s.floor];
    canvas.width=width*24;canvas.height=height*24;
    paintMap(canvas.getContext('2d'),0,0,width,height,24);
    mapDrag=null;mapDragged=false;mapBodyOverflow=document.body.style.overflow;document.body.style.overflow='hidden';
    fullMap.showModal();
    mapScroll.scrollLeft=game.s.x*24+12-mapScroll.clientWidth/2;
    mapScroll.scrollTop=game.s.y*24+12-mapScroll.clientHeight/2;
  };
  fullMap.addEventListener('close',()=>{document.body.style.overflow=mapBodyOverflow;mapDrag=null;$('map').focus({preventScroll:true});});
  fullMap.addEventListener('click',()=>{if(!mapDragged)closeFullMap();mapDragged=false;});
  mapScroll.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    mapDragged=false;mapDrag={id:e.pointerId,x:e.clientX,y:e.clientY,left:mapScroll.scrollLeft,top:mapScroll.scrollTop};
    mapScroll.setPointerCapture(e.pointerId);
  });
  mapScroll.addEventListener('pointermove',e=>{
    if(mapDrag?.id!==e.pointerId)return;
    const dx=e.clientX-mapDrag.x,dy=e.clientY-mapDrag.y;
    if(Math.hypot(dx,dy)>6)mapDragged=true;
    if(mapDragged){mapScroll.scrollLeft=mapDrag.left-dx;mapScroll.scrollTop=mapDrag.top-dy;}
  });
  mapScroll.addEventListener('pointerup',e=>{if(mapDrag?.id===e.pointerId)mapDrag=null;});
  mapScroll.addEventListener('pointercancel',()=>{mapDrag=null;mapDragged=true;});
  mapScroll.addEventListener('lostpointercapture',()=>{mapDrag=null;});
  function showResult(oldLevel,cleared){if(!cleared&&game.s.cleared)modal('Adventure Complete — Browsardry',['You defeated the Ashen Priest-King in the Sealed Sanctum, and the ash mist lifted. Peace returns to the border town of Lynd, the royal capital of Mirea, and the sacred city of Vald.',`Clear Level: ${oldLevel}`],[['Continue Adventure',null,true]]);}
  // Ordinary travel fades on place changes; successful transfer spells also fade within a floor.
  function placeKey(){const s=game.s;return s.scene==='town'?`town:${s.town}:${s.facility}`:`dungeon:${s.floor}`;}
  function beginPlaceTransition(sleep=false,death=false,transfer=false){
    clearLevelUp();
    if($('effect').className==='upgrade')clearEffect();
    const reduced=!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if(reduced&&!sleep&&!death)return;
    const snapshot=document.createElement('canvas');snapshot.width=720;snapshot.height=400;
    snapshot.getContext('2d').drawImage($('view'),0,0);
    placeTransition={snapshot,start:performance.now(),duration:sleep?(reduced?1000:1720):560,sleep,transfer,out:reduced?0:320,hold:1000,into:reduced?0:400};
    if(sleep==='work')Object.assign(placeTransition,{out:reduced?0:1000,hold:3000,into:reduced?0:1000,duration:reduced?3000:5000});
    if(death){clearEffect();Object.assign(placeTransition,{death:true,red:reduced?0:600,black:reduced?0:500,blank:reduced?0:250,hold:3600,into:reduced?0:600,duration:reduced?3600:5550});}
    $('app').dataset.transition=death?'death':sleep?'sleep':'place';
    settlePlaceOutcome(0);
  }
  function resumeOutcome(){
    const outcome=game.s.pendingOutcome;
    if(outcome==='levelUp'){levelUpAt=performance.now()+defeatDuration;render();return;}
    if(outcome==='work')conversation={...game.town.facilities.inn.owner,dialogue:[],shop:{action:'work',phase:'result'}};
    beginPlaceTransition(outcome==='death'?false:outcome==='work'?'work':true,outcome==='death');
    render();
  }
  function settlePlaceOutcome(elapsed){
    if(!placeTransition||!game.s.pendingOutcome)return false;
    const p=placeTransition,at=p.death?p.red+p.black+p.blank+p.hold:p.sleep==='work'?p.duration:p.out;
    if(elapsed<at)return false;
    const outcome=game.s.pendingOutcome;
    game.finishOutcome();notice=game.log.at(-1);
    if(outcome==='death')p.awakened=true;
    if(outcome==='work'&&conversation){conversation.dialogue=[notice];conversation.shop.phase='result';}
    save();return true;
  }
  function finishPlaceTransition(){
    if(!placeTransition)return;
    settlePlaceOutcome(Infinity);
    placeTransition.snapshot.width=0;placeTransition.snapshot.height=0;placeTransition=null;
    $('app').dataset.transition='';render();
    if(ending)$('commands').children[0]?.focus({preventScroll:true});
  }
  function shadePlace(alpha,color='#080e0c'){ctx.save();ctx.globalAlpha=alpha;ctx.fillStyle=color;ctx.fillRect(0,0,720,400);ctx.restore();}
  function clearEffect(){$('effect').className='';$('effect').replaceChildren();}
  function finishLevelRecovery(){
    if(game.s.pendingOutcome!=='levelUp')return;
    game.finishOutcome();levelUpAt=0;save();render();
    toast(`LEVEL UP · Lv.${game.s.level} — HP and MP fully restored`);playLevelUp();
  }
  function clearLevelUp(){levelUpUntil=0;$('level-up-effect').className='';$('level-up-effect').replaceChildren();}
  function playLevelUp(){
    clearLevelUp();
    if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
    const layer=$('level-up-effect');
    for(let i=0;i<54;i++){
      const spark=document.createElement('i');spark.className='level-up-spark';
      spark.style.left=`${2+(i*37)%96}%`;spark.style.top=`${8+(i*47)%104}%`;
      spark.style.width=spark.style.height=`${10+(i*7)%16}px`;
      spark.style.animationDelay=`${(i*67)%600}ms`;spark.style.animationDuration=`${1800+(i*71)%600}ms`;
      layer.append(spark);
    }
    levelUpUntil=performance.now()+3000;void layer.offsetWidth;layer.className='active';
  }
  $('level-up-effect').setAttribute('aria-hidden','true');
  $('level-up-effect').addEventListener('animationend',event=>{if(event.target===$('level-up-effect')&&event.animationName==='level-up-glow')clearLevelUp();});
  function playEffect(kind){
    clearEffect();
    if(kind==='upgrade'&&window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
    if(kind==='upgrade'){
      for(let i=0;i<28;i++){
        const spark=document.createElement('i');spark.className='upgrade-spark';
        spark.style.left=`${12+(i*37)%76}%`;spark.style.top=`${62+(i*11)%30}%`;
        spark.style.width=spark.style.height=`${7+(i*3)%9}px`;
        spark.style.animationDelay=`${(i*43)%260}ms`;spark.style.animationDuration=`${950+(i*67)%350}ms`;
        $('effect').append(spark);
      }
    }
    void $('effect').offsetWidth;$('effect').className=kind;
  }
  $('effect').setAttribute('aria-hidden','true');
  $('effect').addEventListener('animationend',event=>{if(event.target===$('effect')&&event.animationName==='upgrade-glow')clearEffect();});
  function run(fn,effect,sleep=false){
    if(game.s.pendingOutcome||placeTransition||motion||encounter||defeat||portraitFade?.to===0)return;
    const oldPlace=placeKey(),oldScene=game.s.scene,oldEnemy=game.s.enemy,oldHp=game.s.hp,oldMp=game.s.mp,oldLevel=game.s.level,oldEquipment=game.s.weapon+game.s.armor,cleared=game.s.cleared;
    game.log=[];
    hpRecovery=null;
    const result=fn();
    if(oldScene==='battle'&&game.s.scene==='battle'&&result?.healedHp&&!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){
      hpRecovery={hp:result.healedHp,until:performance.now()+200,state:game.s};
    }
    if(game.log.length)messageKeys.delete($('journal'));
    const transfer=effect==='transfer'&&game.s.mp<oldMp;
    if(effect==='transfer')effect=null;
    notice=oldPlace===placeKey()||oldScene==='battle'&&game.s.scene==='town'?game.log.at(-1):null;
    if(effect==='upgrade'&&game.s.weapon+game.s.armor<=oldEquipment){clearEffect();effect=null;}
    if(effect==='heal'&&oldScene!=='battle'&&game.s.hp<=oldHp){$('effect').className='';effect=null;}
    if(effect)playEffect(effect);else if(game.s.hp<oldHp)playEffect('hit');
    if(oldScene!==game.s.scene)selection=0;
    // Persist victory immediately; the fading enemy is only a visual snapshot.
    save();
    if(sleep||transfer||oldPlace!==placeKey()){beginPlaceTransition(sleep,oldScene==='battle'&&game.s.scene==='town',transfer);if(sleep!=='work')conversation=null;portraitFade=null;}
    if(oldEnemy&&oldEnemy.hp<=0&&game.s.scene==='dungeon'){
      defeat={enemy:{...oldEnemy},start:performance.now(),duration:defeatDuration,reduced:!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,oldLevel,cleared};render();return;
    }
    if(oldScene!=='battle'&&game.s.scene==='battle')beginEncounter();else render();
    showResult(oldLevel,cleared);
  }
  function finishDefeat(){const result=defeat;defeat=null;selection=0;if(game.s.pendingOutcome==='levelUp')finishLevelRecovery();else render();showResult(result.oldLevel,result.cleared);}
  const moveButtons=[...document.querySelectorAll('[data-move]')];
  function lockMotion(locked,allowDirections=false){moveButtons.forEach(b=>b.disabled=locked&&!allowDirections);[...$('commands').children].forEach(b=>b.disabled=locked);$('commands').style.pointerEvents=locked?'none':'';$('menu').disabled=locked;$('map-toggle').disabled=locked;}
  function beginEncounter(){bufferedMove=null;clearLevelUp();encounter={start:performance.now(),duration:1100,reduced:!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches};selection=0;render();}
  function finishMotion(){if(!motion)return;motion=null;const next=bufferedMove;bufferedMove=null;selection=0;if(game.s.scene==='battle')beginEncounter();else{lockMotion(false);render();if(next)navigate(next);}}
  function navigate(name){
    if(title||game.s.pendingOutcome||placeTransition||encounter||defeat||$('dialog').open||game.s.scene!=='dungeon')return;
    const turns={left:-1,right:1,around:2};if(name!=='forward'&&!(name in turns))return;
    if(motion){bufferedMove??=name;return;}
    const from={x:game.s.x,y:game.s.y,direction:game.s.direction};
    game.log=[];
    if(name==='forward'){if(!game.move()){save();render();return;}}else game.turn(turns[name]);
    // Store the destination immediately, but reveal encounters and new UI after arrival.
    save();
    if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){if(game.s.scene==='battle')beginEncounter();else render();return;}
    motion={from,to:{x:game.s.x,y:game.s.y},turn:turns[name]||0,start:performance.now(),duration:name==='around'?460:name==='forward'?280:260};
    lockMotion(true,true);draw();
  }
  moveButtons.forEach(b=>b.onclick=()=>navigate(b.dataset.move));
  function showWarp(){
    const targets=game.warpFloors();
    modal('Teleport',['Spend 1 MP to travel to a floor you have reached. On B1F you arrive at the exit to town. On other floors you arrive at the stairs up.'],[
      ...targets.map(f=>[`B${W.floors[f].level}F`,()=>run(()=>game.warp(W.floors[f].id),'transfer'),false,`▲ ${W.floors[f].level===1?'Exit to town':'Stairs up'} · 1 MP · Magic ore: ${game.s.ores.includes(W.floors[f].oreId)?'Collected':'Uncollected'}`]),
      ['Back',showActions]
    ]);
  }
  function showRecall(){
    if(title||placeTransition||motion||encounter||defeat||$('dialog').open||game.s.scene!=='dungeon')return;
    modal('Recall',['Spend 3 MP to return to town?'],[
      ['Yes',()=>run(()=>game.recall(),'transfer')],
      ['No']
    ]);
    $('dialog-buttons').children[1].focus();
  }
  function showActions(){
    if(title||placeTransition||motion||encounter||defeat||$('dialog').open||game.s.scene!=='dungeon')return;
    modal('Actions',[],[
      ['Examine',()=>run(()=>game.interact()),true,'Check the tile at your feet'],
      ['Teleport',showWarp,false,'1 MP · Visit a known floor'],
      ['Recall',showRecall,false,'3 MP · Return to town'],
      ['Heal',()=>run(()=>game.heal(),'heal'),false,`3 MP · HP+${20+game.s.level*3}`],
      ['Healing Potion',()=>run(()=>game.potion()),false,`In stock: ${game.s.potions} · HP+28`],
      ['Close']
    ],'actions');
  }
  function commandList(){const s=game.s,town=game.town;
    if(ending){
      if(placeTransition)return [];
      return ending.page+1<ending.story.pages.length?[['Next','',nextEndingPage,'modal']]:[['Return to Title','',finishEnding,'modal']];
    }
    if(conversation&&!conversation.shop){
      if(hasNextTalkPage())return [['Next','Hear more',nextTalkPage,'modal']];
      if(conversation.ending&&!endingDeclined)return [['Yes','',beginEnding,'modal'],['No','',declineEnding,'modal']];
      return [['End Conversation','Return to the patrons',finishTalk,'modal']];
    }
    if(conversation?.shop?.phase==='confirm'&&conversation.shop.action==='work')return [['Yes','Help around the inn',confirmShop,'modal'],['No','Decline the work',finishTalk,'modal']];if(conversation?.shop?.phase==='confirm')return [[['weapon','armor'].includes(conversation.shop.action)?'Upgrade':conversation.shop.action==='rest'?'Stay the Night':'Buy','Confirm these terms',confirmShop,'modal'],['Cancel','Return at no cost',finishTalk,'modal']];if(s.scene==='town'){
    const back=['Back to Town Square','Choose another destination',()=>game.leave()];
    if(!s.facility)return [['Tavern',town.facilities.tavern.name,()=>game.visit('tavern')],['Smithy',town.facilities.smith.name,()=>game.visit('smith')],['Apothecary',town.facilities.pharmacy.name,()=>game.visit('pharmacy')],['Inn',town.facilities.inn.name,()=>game.visit('inn')],['Enter Dungeon',W.floors[W.entryFloor(s.town)].name,()=>game.enter()],['Leave Town','View destinations and fares',()=>game.visit('travel')],['Use Healing Potion',`In stock: ${s.potions} · HP+28`,()=>game.potion(),'heal'],['Cast Heal',`Heal · 3 MP · HP+${20+s.level*3}`,()=>game.heal(),'heal']];
    if(s.facility==='travel')return [...town.routes.map(r=>[W.townById[r.town].name,`Fare: ${r.cost}G${s.gold<r.cost?' · Not enough gold':''}`,()=>game.travel(r.town)]),back];
    const commands={
      tavern:tavernGuests().map(guest=>[`Talk to ${guest.name}`,guest.role,()=>talk(guest),'modal']),
      smith:[['Upgrade Weapon',`Attack +6 · 1 ore + ${game.upgradeCost(true)}G`,()=>shopOffer('weapon'),'modal'],['Upgrade Armor',`Defense +6 · 1 ore + ${game.upgradeCost(false)}G`,()=>shopOffer('armor'),'modal']],
      pharmacy:[['Buy Healing Potion',`${town.potionCost}G · Restores 28 HP`,()=>shopOffer('buy'),'modal']],
      inn:[['Stay the Night',`${town.innCost}G · Fully restores HP and MP`,()=>shopOffer('rest'),'modal'],...(game.canWorkInn?[['Help at the Inn',`Earn ${town.facilities.inn.work.reward}G`,()=>shopOffer('work'),'modal']]:[])],
    };return [...commands[s.facility],back];
  }
    if(s.scene==='dungeon'&&!defeat)return [['Actions','Choose an action',showActions,'modal']];
    return [['Attack','Strike with your weapon',()=>game.act(0,true),'hit'],['Flame','4 MP',()=>game.act(1,true),'fire'],['Heal','MP3',()=>game.act(2,true),'heal'],['Healing Potion',`In stock: ${s.potions}`,()=>game.act(3,true),'heal'],['Guard','Reduce damage. Gain 1 MP below 3 MP.',()=>game.act(4,true)],['Flee','Escape into the dungeon',()=>game.act(5,true)]];
  }
  function render(){
    debugInput='';
    if(!isDebugScreen())debugBadgeClicks=0;
    syncImages();
    $('app').dataset.scene=title?'title':game.s.scene;
    $('app').dataset.town=String(game.s.town);
    $('controls').className=game.s.scene==='dungeon'&&!defeat?'controls exploration-controls':'controls';
    $('title-screen').hidden=!title;$('play').hidden=title;$('menu').hidden=title||!!ending;$('edition').hidden=!title;
    if(title){clearEffect();messageKeys.delete($('journal'));drawTitle();return;}const s=game.s;
    if($('effect').className==='upgrade'&&(s.facility!=='smith'||!conversation))clearEffect();
    $('region').textContent=game.town.region;$('location').textContent=s.scene==='town'?(s.facility==='travel'?'Town Outskirts':s.facility?game.town.facilities[s.facility].name:game.town.name):W.floors[s.floor].name;$('floor-badge').textContent=s.scene==='town'?'TOWN':`B${W.floors[s.floor].level}F`;
    $('level').textContent=s.level;$('gold').textContent=s.gold.toLocaleString();$('hp-label').textContent=`HP ${s.hp} / ${game.maxHp}`;$('mp-label').textContent=`MP ${s.mp} / ${game.maxMp}`;$('hp-bar').style.width=`${s.hp/game.maxHp*100}%`;$('mp-bar').style.width=`${s.mp/game.maxMp*100}%`;
    $('xp').textContent=s.level===99?'EXP - / -':`EXP ${s.xp} / ${game.nextXp}`;
    $('hp-recovery').hidden=title||s.scene!=='battle'||!hpRecovery||hpRecovery.state!==s;
    if(hpRecovery)$('hp-recovery').style.width=`${hpRecovery.hp/game.maxHp*100}%`;
    $('equipment').textContent=`Weapon +${s.weapon} · Armor +${s.armor} · Potions ${s.potions} · Ore ${s.ore} · ATK ${game.power} / DEF ${game.defense}`;$('position').textContent=s.scene==='town'?(s.cleared?'✦ Adventure Complete':'Preparing for the journey'): `${['N','E','S','W'][s.direction]} · ${s.x}, ${s.y}`;
    $('view-caption').textContent=s.scene==='town'?(s.facility==='travel'?'Choose your next destination and check the fare.':s.facility?game.town.facilities[s.facility].info[0]:'Prepare in town or enter the dungeon.'):s.scene==='battle'?'One enemy stands before you. Choose your next move.':({'E':'▲ Exit to town · Examine to leave','>':`▼ Stairs down · Examine to reach B${W.floors[s.floor].level+1}F`,'<':`▲ Stairs up · Examine to reach B${W.floors[s.floor].level-1}F`,'O':s.ores.includes(W.floors[s.floor].oreId)?'Ore already mined':'Magic ore · Examine to collect','C':'Treasure chest · Examine to open','B':s.bosses.includes(W.bossKey(s.floor))?'Dungeon Lord\'s Chamber · All is quiet':W.enemyById[W.floors[s.floor].bossEnemy]?.finalBoss?'Final Altar · The source of the ash mist awaits':'Dungeon Lord\'s Chamber'}[game.tileAt(s.x,s.y)]||'Beyond the stone walls, one step at a time.');
    $('map-toggle').hidden=s.scene!=='dungeon'||!!defeat;$('map').hidden=s.scene!=='dungeon'||!!defeat||!mapOpen;$('movement').hidden=s.scene!=='dungeon'||!!defeat;$('enemy-info').hidden=s.scene!=='battle'||!!encounter;$('encounter-banner').hidden=!encounter;if(s.enemy){$('enemy-name').textContent=(W.enemyById[s.enemy.kind].finalBoss?'◆ Final Battle · ':s.enemy.boss?'◆ Dungeon Lord · ':'')+W.names[s.enemy.kind];$('encounter-name').textContent=(W.enemyById[s.enemy.kind].finalBoss?'Final Battle · ':s.enemy.boss?'Dungeon Lord · ':'')+W.names[s.enemy.kind];$('enemy-hp').style.width=`${s.enemy.hp/W.health[s.enemy.kind]*100}%`;}
    updateMapToggleLabel();
    $('view-caption').hidden=s.scene==='town';
    const presence=$('enemy-presence');
    presence.hidden=s.scene!=='dungeon'||!!defeat;
    if(!presence.hidden){
      const rate=game.encounterRate;
      const intensity=rate<=LOW_ENCOUNTER_PERCENT/100?'low':
        rate<=MODERATE_ENCOUNTER_PERCENT/100?'moderate':'high';
      presence.dataset.intensity=intensity;
      presence.textContent=presenceLabels[intensity];
    }
    $('view').setAttribute('aria-label',conversation?`Portrait of ${conversation.name} at ${game.town.facilities[s.facility].name}`:'Town, dungeon, or enemy view');
    let lines=s.scene==='town'?['Prepare in town or enter the dungeon.']:[...game.log];
    if(s.scene==='town'&&s.facility){
      const info=s.facility==='travel'?['Choose a destination to pay the fare and travel. You need enough gold to make the trip.']:game.town.facilities[s.facility].info;
      lines=[...info];
    }
    if(s.scene==='town'&&notice)lines=[notice];
    if(conversation){const dialogue=talkDialogue(),size=conversation.shop?dialogue.length:(conversation.dialoguePageSize??dialogue.length),page=conversation.shop?0:conversationPage;lines=[conversation.name+' · '+conversation.role,...dialogue.slice(page*size,(page+1)*size)];}
    if(ending){
      $('location').textContent=ending.story.title;
      $('floor-badge').textContent='ENDING';
      $('view').setAttribute('aria-label',ending.story.title+' background');
      lines=placeTransition?[]:ending.story.pages[ending.page];
    }
    if(placeTransition?.death&&!placeTransition.awakened||placeTransition?.sleep==='work')lines=[];
    $('journal').dataset.conversation=conversation&&!ending?'true':'false';
    $('journal').dataset.ending=ending?'true':'false';
    messageLines($('journal'),lines,ending?`ending:${ending.page}`:`${placeKey()}:${conversation?.id||''}`);
    const focusedCommand=document.activeElement?.dataset?.command;
    actions=commandList();$('commands').replaceChildren();actions.forEach(([label,sub,fn,effect],i)=>{const b=document.createElement('button');b.dataset.command=String(i);numberButton(b,i);b.textContent=label;if(sub){const span=document.createElement('span');span.textContent=sub;b.append(span);}b.onclick=()=>{if(placeTransition||portraitFade?.to===0)return;effect==='modal'?fn():run(fn,effect);};$('commands').append(b);});
    if(focusedCommand!==undefined)$('commands').children[Math.min(Number(focusedCommand),actions.length-1)]?.focus({preventScroll:true});
    $('keyboard-note').textContent=ending?'':s.scene==='dungeon'?'1: Actions · W/↑: Forward · A/D: Turn · S/↓: Turn around':encounter?'Enemy sighted · Get ready…':'1–9: Select by position · Autosaves after each action';if(encounter)$('view-caption').textContent='You sense an enemy nearby. Get ready.';if(defeat){$('view-caption').textContent=W.names[defeat.enemy.kind]+' defeated!';$('keyboard-note').textContent='Enemy defeated · Wait a moment.';}lockMotion(!!game.s.pendingOutcome||!!placeTransition||!!encounter||!!defeat||portraitFade?.to===0);draw();drawMap();
  }
  function drawImageError(c,x,y,label,width=400){
    c.save();c.fillStyle='#080e0ce8';c.fillRect(x-width/2,y-34,width,68);
    c.textAlign='center';c.textBaseline='middle';c.fillStyle='#d8b879';c.font='16px "Yu Gothic",Meiryo,sans-serif';c.fillText(label,x,y-13,width-24);
    c.fillStyle='#ece5d6';c.font='18px "Yu Gothic",Meiryo,sans-serif';c.fillText('Image failed to load',x,y+14,width-24);c.restore();
  }
  // Fit the complete background, preserving its aspect ratio without clipping.
  function drawScenery(c,w,h,scenery){
    c.fillStyle=scenery?.ready?'#080e0c':'#000';
    c.fillRect(0,0,w,h);
    if(!scenery?.ready){if(scenery?.failed)drawImageError(c,w/2,h*.85,'Background');return false;}
    const img=scenery.img,scale=Math.min(w/img.naturalWidth,h/img.naturalHeight),dw=img.naturalWidth*scale,dh=img.naturalHeight*scale;
    c.drawImage(img,0,0,img.naturalWidth,img.naturalHeight,(w-dw)/2,(h-dh)/2,dw,dh);
    return true;
  }
  function drawGuest(){
    const asset=conversation&&images.get(conversation.image);if(!asset?.ready){if(asset?.failed)drawImageError(ctx,360,210,conversation.name+' portrait');return;}
    // The transparent 480×720 portraits end at the waist and scale with the scenery.
    const img=asset.img,sh=img.naturalHeight*2/3,dh=380,dw=img.naturalWidth*dh/sh;
    // Start only once the image is ready, so slow loading cannot consume the fade.
    if(portraitFade?.start===null)portraitFade.start=performance.now();
    ctx.save();ctx.globalAlpha=portraitOpacity();
    ctx.drawImage(img,0,0,img.naturalWidth,sh,(720-dw)/2,400-dh,dw,dh);ctx.restore();
  }
  function polygon(c,points,color){c.fillStyle=color;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();}
  function drawTown(){
    const facility=game.s.facility;
    const path=facility==='travel'?game.town.travelImage:facility?game.town.facilities[facility]?.image:game.town.image;
    drawScenery(ctx,720,400,images.get(path));
  }
  function drawTitle(){
    $('title-screen').dataset.sceneryReady=String(drawScenery(titleCtx,960,580,images.get(titleImage)));
  }
  // 描画視点だけを進行方向の一歩手前に置く。移動・地図・イベントは現在地のまま。
  // 背後が壁の場合も仮想視点を置けるよう、レイは視点自身のマスを判定せず進める。
  function camera(){
    const s=game.s;if(!motion)return {x:s.x,y:s.y,dx:W.dx[s.direction],dy:W.dy[s.direction]};
    const t=Math.min(1,Math.max(0,(frame-motion.start)/motion.duration)),ease=t*t*(3-2*t);
    const angle=(motion.from.direction+motion.turn*ease)*Math.PI/2;
    return {x:motion.from.x+(motion.to.x-motion.from.x)*ease,y:motion.from.y+(motion.to.y-motion.from.y)*ease,
      dx:motion.turn&&t>0?Math.sin(angle):W.dx[motion.from.direction],dy:motion.turn&&t>0?-Math.cos(angle):W.dy[motion.from.direction]};
  }
  function dungeon(){const s=game.s,w=720,h=400,half=h/2,pose=camera(),dX=pose.dx,dY=pose.dy,px=pose.x+.5-dX,py=pose.y+.5-dY;
    const texture=images.get(W.floors[s.floor].wallTexture),wallTexture=texture?.img,wallReady=texture?.ready;
    // 模様を固定表示せず、床も天井も地平線に向かって暗くなる面として描く。
    const sky=ctx.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#111b18');sky.addColorStop(.5,'#050c0a');sky.addColorStop(1,'#55533a');ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
    // 後方の仮想カメラが旋回すると壁内を通るため、現在地より背後の壁面を除外する。
    // 各レイの前向き成分は1なので、距離1が冒険者を通るクリップ平面になる。
    const nearClip=motion?.turn?1:0;
    const depths=[];
    for(let col=0;col<w;col+=2){const cam=2*col/w-1,rx=dX-dY*.66*cam,ry=dY+dX*.66*cam;let mx=Math.floor(px),my=Math.floor(py);const ddx=rx===0?Infinity:Math.abs(1/rx),ddy=ry===0?Infinity:Math.abs(1/ry),sx=rx<0?-1:1,sy=ry<0?-1:1;let tx=(rx<0?px-mx:mx+1-px)*ddx,ty=(ry<0?py-my:my+1-py)*ddy,side=false;
      // クリップ面が壁の内部を横切る列は断面で塞ぎ、壁の向こうへのレイ探索を止める。
      const capped=nearClip>0&&W.tile(s.floor,Math.floor(px+nearClip*rx),Math.floor(py+nearClip*ry))==='#';
      if(!capped)for(let n=0;n<64;n++){if(tx<ty){tx+=ddx;mx+=sx;side=false;}else{ty+=ddy;my+=sy;side=true;}if(W.tile(s.floor,mx,my)==='#'&&(side?ty-ddy:tx-ddx)>=nearClip)break;}
      const dist=capped?nearClip:Math.max(.05,side?ty-ddy:tx-ddx);depths[col/2]=dist;const height=h/dist,top=(h-height)/2,hit=capped?pose.x*(-dY)+pose.y*dX+.66*cam:side?px+dist*rx:py+dist*ry,u=hit-Math.floor(hit),shade=Math.max(.1,1/(1+dist*.3))*(capped?.65:side?.73:1),mortar=u<.015||u>.985?-22:0;
      const drawTop=Math.max(0,top),drawHeight=Math.min(h,top+height)-drawTop;
      if(wallReady){
        // A vertical texture strip follows the wall hit point; clip UVs when the wall fills the view.
        const textureU=(!side&&rx>0||side&&ry<0)?1-u:u;
        const sx=Math.min(wallTexture.naturalWidth-1,Math.floor(textureU*wallTexture.naturalWidth));
        const sy=(drawTop-top)/height*wallTexture.naturalHeight,sh=drawHeight/height*wallTexture.naturalHeight;
        ctx.drawImage(wallTexture,sx,sy,1,sh,col,drawTop,2,drawHeight);
        ctx.fillStyle=`rgba(0,0,0,${1-shade})`;ctx.fillRect(col,drawTop,2,drawHeight);
      }else{
        ctx.fillStyle=`rgb(${Math.max(0,126*shade+mortar)},${Math.max(0,132*shade+mortar)},${Math.max(0,109*shade+mortar)})`;ctx.fillRect(col,drawTop,2,drawHeight);
      }
    }
    // Include events within three steps, including visible cells to either side.
    // Wall depths below reject occluded events; project from the moving camera.
    // Turns still hide bubbles so side events cannot drift across the view.
    const landmarks=[];
    if(!motion?.turn)for(let ox=-3;ox<=3;ox++)for(let oy=-3;oy<=3;oy++){
      if(Math.abs(ox)+Math.abs(oy)>3||ox*dX+oy*dY<0)continue;
      const x=s.x+ox,y=s.y+oy,t=game.tileAt(x,y);
      if(!'ECO<>B'.includes(t)||t==='C'&&s.chests.includes(W.key(s.floor,x,y))||t==='B'&&s.bosses.includes(W.bossKey(s.floor))||t==='O'&&s.ores.includes(W.floors[s.floor].oreId))continue;
      const distance=(x-pose.x)*dX+(y-pose.y)*dY;
      const lateral=-(x-pose.x)*dY+(y-pose.y)*dX;
      landmarks.push({t,z:distance+1,distance,lateral});
    }

    const shade=ctx.createRadialGradient(w/2,h/2,20,w/2,h/2,w*.63);shade.addColorStop(0,'transparent');shade.addColorStop(1,'#020a08c9');ctx.fillStyle=shade;ctx.fillRect(0,0,w,h);
    if(texture?.failed)drawImageError(ctx,360,100,'Dungeon wall texture');
    // Battle and defeat presentations keep the dungeon background free of event bubbles.
    if(s.scene==='battle'||defeat)return;
    // Keep the bubble above the caption, including when a short screen crops the Canvas.
    const view=$('view'),displayHeight=view.clientHeight||h,scale=Math.max((view.clientWidth||w)/w,displayHeight/h),cropY=(h*scale-displayHeight)/2,markerY=Math.min(h-55,(displayHeight+cropY-40)/scale);
    landmarks.sort((a,b)=>b.z-a.z).forEach(({t,z,distance,lateral})=>{const x=w/2*(1+lateral/(z*.66)),y=Math.min(markerY,half+h/(2*z));if(x<0||x>=w||depths[Math.floor(x/2)]<z-.2)return;drawLandmark(t,x,y,distance);});
  }
  function drawLandmark(tile,x,y,distance){
    const label={E:'▲ Exit to Town',C:'Treasure Chest',O:'Magic Ore','>':'▼ Stairs Down','<':'▲ Stairs Up',B:W.enemyById[W.floors[game.s.floor].bossEnemy]?.name}[tile];
    // Scale the entire bubble by distance from the player, rather than the rear camera.
    const size=.85/(1+.7*distance),fontSize=30*size,height=54*size,radius=12*size;
    ctx.save();ctx.font=`bold ${fontSize}px "Yu Gothic",Meiryo,sans-serif`;
    const width=Math.min(704,ctx.measureText(label).width+28*size);
    const cx=Math.max(width/2+8,Math.min(720-width/2-8,x)),left=cx-width/2,right=cx+width/2,bottom=y-14*size,top=bottom-height,tail=Math.max(left+20*size,Math.min(right-20*size,x));
    ctx.globalAlpha=Math.max(0,Math.min(1,4-distance));ctx.fillStyle=tile==='B'?'#a64248':tile==='C'?'#e5cb8f':tile==='O'?'#83d79b':tile==='>'?'#c7a0ef':'#b9d5c2';ctx.shadowColor='#000b';ctx.shadowBlur=12*size;ctx.shadowOffsetY=4*size;
    // A rounded speech bubble points to the event's projected position on the floor.
    ctx.beginPath();ctx.moveTo(left+radius,top);ctx.lineTo(right-radius,top);ctx.quadraticCurveTo(right,top,right,top+radius);ctx.lineTo(right,bottom-radius);ctx.quadraticCurveTo(right,bottom,right-radius,bottom);
    ctx.lineTo(tail+9*size,bottom);ctx.lineTo(x,y);ctx.lineTo(tail-9*size,bottom);ctx.lineTo(left+radius,bottom);ctx.quadraticCurveTo(left,bottom,left,bottom-radius);ctx.lineTo(left,top+radius);ctx.quadraticCurveTo(left,top,left+radius,top);ctx.closePath();ctx.fill();
    ctx.shadowBlur=0;ctx.shadowOffsetY=0;ctx.fillStyle=tile==='B'?'#ffffff':'#14241d';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,cx,top+height/2+1,width-28*size);ctx.restore();
  }
  function draw(){
    if(title)return;const s=game.s;ctx.clearRect(0,0,720,400);
    const elapsed=placeTransition?performance.now()-placeTransition.start:0;
    if(placeTransition?.death){
      const {snapshot,red,black,blank,hold}=placeTransition;
      if(elapsed<red){ctx.drawImage(snapshot,0,0,720,400);const t=elapsed/red;shadePlace(t*t*(3-2*t),'#8b0000');return;}
      if(elapsed<red+black){shadePlace(1,'#8b0000');const t=(elapsed-red)/black;shadePlace(t*t*(3-2*t),'#000000');return;}
      if(elapsed<red+black+blank+hold){
        shadePlace(1,'#000000');
        if(elapsed>=red+black+blank){ctx.save();ctx.fillStyle='#ede3cc';ctx.font='26px "Yu Mincho",serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('You died...',360,180);ctx.font='18px "Yu Mincho",serif';ctx.fillStyle='#9b958a';ctx.fillText('Somehow, you lost half your gold...',360,220);ctx.restore();}
        return;
      }
    }
    if(placeTransition?.sleep){
      const {snapshot,out,hold}=placeTransition;
      if(elapsed<out){ctx.drawImage(snapshot,0,0,720,400);const t=elapsed/out;shadePlace(t*t*(3-2*t),placeTransition.sleep==='work'?'#000000':'#080e0c');return;}
      if(elapsed<out+hold){shadePlace(1,placeTransition.sleep==='work'?'#000000':'#080e0c');ctx.save();ctx.fillStyle='#ede3cc';ctx.font=placeTransition.sleep==='work'?'40px "Yu Mincho",serif':'20px \"Yu Mincho\",serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(placeTransition.sleep==='work'?'You worked hard!':'You slept soundly...',360,200);ctx.restore();return;}
    }
    const fade=placeTransition?Math.max(0,Math.min(1,(performance.now()-placeTransition.start)/placeTransition.duration)):1;
    if(placeTransition&&!placeTransition.sleep&&!placeTransition.death&&fade<.5){
      ctx.drawImage(placeTransition.snapshot,0,0,720,400);
      const t=fade*2;shadePlace(t*t*(3-2*t),placeTransition.transfer?'#ffffff':'#080e0c');return;
    }
    if(ending)drawScenery(ctx,720,400,images.get(ending.story.image));
    else if(s.scene==='town'){drawTown();drawGuest();}else dungeon();
    if(!motion&&(defeat||s.scene==='battle'&&s.enemy)){
      const e=defeat?defeat.enemy:s.enemy,sp=images.get(W.enemyById[e.kind].image);
      const reveal=encounter&&!encounter.reduced?Math.max(0,Math.min(1,(frame-encounter.start-180)/650)):1,ease=reveal*reveal*(3-2*reveal);
      const fall=defeat?(defeat.reduced?1:Math.max(0,Math.min(1,(frame-defeat.start-120)/650))):0,fade=fall*fall*(3-2*fall),opacity=defeat?1-fade:ease;
      ctx.fillStyle=`rgba(5,11,8,${defeat ? .67*opacity : .67+.12*(1-ease)})`;ctx.fillRect(0,0,720,400);
      ctx.save();ctx.globalAlpha=opacity;
      ctx.fillStyle='#0009';ctx.beginPath();ctx.ellipse(360,346,100,12,0,0,Math.PI*2);ctx.fill();
      if(sp?.ready){
        const [x,y,w,h]=sp.crop||[0,0,sp.img.naturalWidth,sp.img.naturalHeight];
        const fit=Math.min((e.boss?360:310)/w,268/h)*(defeat?1-.14*fade:.88+.12*ease),breathe=defeat?24*fade:encounter?20*(1-ease):Math.sin(frame/700)*3;
        ctx.drawImage(sp.img,x,y,w,h,360-w*fit/2,350-h*fit+breathe,w*fit,h*fit);
      }else{
        if(sp?.failed)drawImageError(ctx,360,210,W.names[e.kind]+' image');
        ctx.fillStyle='#b6ab84';ctx.font='70px Georgia';ctx.textAlign='center';ctx.fillText('◆',360,270);ctx.font='16px sans-serif';ctx.fillText(W.names[e.kind],360,310);
      }
      ctx.restore();
    }
    if(placeTransition){const t=placeTransition.death?Math.max(0,Math.min(1,(elapsed-placeTransition.red-placeTransition.black-placeTransition.blank-placeTransition.hold)/placeTransition.into)):placeTransition.sleep?Math.max(0,Math.min(1,(elapsed-placeTransition.out-placeTransition.hold)/placeTransition.into)):(fade-.5)*2;shadePlace(1-t*t*(3-2*t),placeTransition.death?'#000000':placeTransition.transfer?'#ffffff':placeTransition.sleep==='work'?'#000000':'#080e0c');}
  }
  function drawMap(){
    const s=game.s,{width,height}=W.dimensions[s.floor];
    const left=Math.max(0,Math.min(width-13,s.x-6)),top=Math.max(0,Math.min(height-11,s.y-5));
    mapCtx.clearRect(0,0,182,154);
    paintMap(mapCtx,left,top,Math.min(width,left+13),Math.min(height,top+11),14);
  }
  function paintMap(c,left,top,right,bottom,cell){
    const s=game.s,seen=new Set(s.explored);
    c.save();c.scale(cell/14,cell/14);
    for(let y=top;y<bottom;y++)for(let x=left;x<right;x++){
      if(!seen.has(W.key(s.floor,x,y)))continue;
      const t=game.tileAt(x,y),px=(x-left)*14,py=(y-top)*14;
      c.fillStyle=t==='#'?'#58634d':'#1e3529';c.fillRect(px,py,13,13);
      if('ECO<>B'.includes(t)){
        const used=t==='O'&&s.ores.includes(W.floors[s.floor].oreId)||t==='C'&&s.chests.includes(W.key(s.floor,x,y))||t==='B'&&s.bosses.includes(W.bossKey(s.floor));
        if(used)continue;c.fillStyle=t==='B'?'#d19476':'#d8c688';c.textAlign='center';c.font='10px monospace';
        c.fillText(({E:'▲',C:'C',O:'O',B:'B','>':'▼','<':'▲'})[t],px+7,py+11);
      }
    }
    const x=(s.x-left)*14+7,y=(s.y-top)*14+7,dX=W.dx[s.direction],dY=W.dy[s.direction];
    polygon(c,[[x+dX*7,y+dY*7],[x-dX*5-dY*5,y-dY*5+dX*5],[x-dX*5+dY*5,y-dY*5-dX*5]],'#f4dfa1');
    c.restore();
  }
  function isDebugScreen(){
    const s=game.s;
    return !title&&s.scene==='town'&&s.town===0&&s.facility==='travel';
  }
  function canOpenDebugDialog(){
    return isDebugScreen()&&!$('dialog').open&&!placeTransition&&!motion&&!encounter&&!defeat;
  }
  function applyDebugMode(markBosses=false){
    run(()=>{
      const s=game.s;
      s.level=99;
      s.gold=1000000;
      s.potions=99;
      s.ore=99;
      s.reachedFloors=[...new Set([...s.reachedFloors,...W.floors.map(f=>f.id)])];
      s.hp=game.maxHp;
      s.mp=game.maxMp;
      if(markBosses){
        const bossKeys=[0,1].map(town=>W.bossKey(W.lastFloor(town)));
        s.bosses=[...new Set([...s.bosses,...bossKeys])];
        s.cleared=W.completed(s);
      }
      game.say('Debug mode enabled.');
    });
  }
  function showDebugDialog(){
    debugInput='';
    debugBadgeClicks=0;
    modal('Debug Mode',['Enable debug mode?'],[
      ['Yes',()=>applyDebugMode()],
      ['Yes + Boss Clears',()=>applyDebugMode(true)],
      ['No']
    ]);
    $('dialog-buttons').children[2].focus();
  }
  $('floor-badge').addEventListener('click',()=>{
    if(canOpenDebugDialog()&&++debugBadgeClicks===10)showDebugDialog();
  });
  function readDebugInput(e){
    if(!canOpenDebugDialog()||e.altKey||e.ctrlKey||e.metaKey){debugInput='';return false;}
    if(e.repeat)return false;
    const key=e.key.toLowerCase();
    if(!/^[a-z]$/.test(key)){debugInput='';return false;}
    e.preventDefault();
    debugInput='debug'.startsWith(debugInput+key)?debugInput+key:key==='d'?'d':'';
    if(debugInput==='debug')showDebugDialog();
    return true;
  }
  // Battle presentations finish after their fixed duration, regardless of input.
  document.addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(ending){
    if(k==='f5'||k==='f9'||k==='escape'){e.preventDefault();return;}
    if(!e.repeat&&!placeTransition&&!e.ctrlKey&&!e.altKey&&!e.metaKey)chooseNumber(e,[...$('commands').children]);
    return;
  }if(readDebugInput(e))return;if(e.altKey||e.ctrlKey||e.metaKey)return;if(fullMap.open){e.preventDefault();if(['escape','enter',' ','9'].includes(k))closeFullMap();else{const delta={arrowleft:[-72,0],arrowright:[72,0],arrowup:[0,-72],arrowdown:[0,72]}[k];if(delta){mapScroll.scrollLeft+=delta[0];mapScroll.scrollTop+=delta[1];}}return;}if(document.activeElement===$('map')&&['enter',' '].includes(k)){e.preventDefault();$('map').onclick();return;}if(!title&&game.s.pendingOutcome||encounter||defeat){e.preventDefault();return;}if(e.repeat)return;if($('dialog').open){chooseNumber(e,[...$('dialog-buttons').children]);return;}if(motion&&directionKeys[k]){e.preventDefault();navigate(directionKeys[k]);return;}if(placeTransition||motion||portraitFade?.to===0){if(actionKeyNames.has(k)||k==='escape'||k==='f5'||k==='f9')e.preventDefault();return;}if(title){chooseNumber(e,[$('continue'),$('start')].filter(b=>!b.hidden));return;}if(k==='escape'){e.preventDefault();if(conversation){if(conversation.shop?.phase==='result')run(()=>game.leave());else finishTalk();return;}if(game.s.scene==='town'&&game.s.facility)run(()=>game.leave());else showMenu();return;}if(k==='f5'){e.preventDefault();save(true);return;}if(k==='f9'){e.preventDefault();modal('Load Game',['Load your saved adventure?'],[['Load',load,true],['Cancel']]);return;}const s=game.s;
    if(s.scene==='dungeon'){if(k==='9'){e.preventDefault();$('map-toggle').onclick();return;}if(directionKeys[k]){e.preventDefault();navigate(directionKeys[k]);return;}if(k==='r'){e.preventDefault();showRecall();return;}const f={e:()=>game.interact(),p:()=>game.potion()};if(f[k]){e.preventDefault();run(f[k]);return;}}
    if(chooseNumber(e,[...$('commands').children]))return;
    if((s.scene==='town'||s.scene==='battle')&&(k==='arrowup'||k==='arrowdown')){e.preventDefault();selection=(selection+(k==='arrowup'?-1:1)+actions.length)%actions.length;$('commands').children[selection].focus();}
  });
  $('dialog').addEventListener('close',()=>{if(lastFocus?.isConnected)lastFocus.focus();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){bufferedMove=null;clearLevelUp();if(!game.s.pendingOutcome)finishPlaceTransition();finishMotion();if(portraitFade?.to===0)closeTalk();else if(portraitFade){portraitFade=null;draw();}save();}else if(encounter||defeat){(encounter||defeat).start=performance.now();}});window.addEventListener('pagehide',()=>{clearLevelUp();save();});
  function animate(t){
    frame=t;
    revealMessages(t);
    if(hpRecovery&&t>=hpRecovery.until){hpRecovery=null;$('hp-recovery').hidden=true;}
    if(levelUpUntil&&t>=levelUpUntil)clearLevelUp();
    if(!document.hidden&&!title){
      if(!defeat&&game.s.pendingOutcome==='levelUp'&&t>=levelUpAt)finishLevelRecovery();
      if(placeTransition){
        const elapsed=t-placeTransition.start;
        if(settlePlaceOutcome(elapsed))render();
        if(elapsed>=placeTransition.duration)finishPlaceTransition();
        else draw();
      }
      else if(portraitFade){
        if(portraitFade.start!==null){
          if(t-portraitFade.start>=portraitFade.duration){if(portraitFade.to===0)closeTalk();else{portraitFade=null;draw();}}
          else draw();
        }
      }
      else if(motion&&t-motion.start>=motion.duration)finishMotion();
      else if(encounter){
        if(t-encounter.start>=encounter.duration){encounter=null;render();}
        else draw();
      }else if(defeat){
        if(t-defeat.start>=defeat.duration)finishDefeat();
        else draw();
      }else if(motion||game.s.scene==='battle')draw();
    }
    requestAnimationFrame(animate);
  }
  syncTitle();render();requestAnimationFrame(animate);
})();
