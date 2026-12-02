(() => {
  const $ = (selector) => document.querySelector(selector);
  const beats = [
    { kind:"reserve", id:"C3", flight:"KL-218", title:"One belt is already reserved.", copy:"C3 is assigned to KL-218 and removed from the candidate set. C1 and C2 can still take bags.", concept:"STATE CHECK · RESERVED BELTS ARE INELIGIBLE FOR OTHER FLIGHTS" },
    { kind:"route", bag:"BAG-501", flight:"AF-042", title:"First bag: compare eligible belts.", copy:"C1 and C2 both have zero bags. The queue lengths tie, so registry order gives C1 first priority. C3 is skipped.", concept:"GREEDY ROUTING · MINIMUM QUEUE, THEN FIRST IN ARRAY" },
    { kind:"route", bag:"BAG-502", flight:"AF-042", title:"Second bag: balance the load.", copy:"C1 has one waiting bag; C2 has none. C2 has the smaller queue, so the next bag goes there.", concept:"ARRAY SCAN · COMPARE EACH ELIGIBLE BELT IN O(C) TIME" },
    { kind:"route", bag:"BAG-503", flight:"LH-600", title:"Third bag: apply the tie rule.", copy:"C1 and C2 each have one bag. Equal load means C1 wins because it appears first in the conveyor registry.", concept:"DETERMINISTIC TIE BREAK · STABLE CONVEYOR ORDER" },
    { kind:"release", id:"C3", flight:"KL-218", title:"Connection cleared. Release C3.", copy:"KL-218 has left the transfer window. Remove the reservation and C3 can accept new bags.", concept:"STATUS TRANSITION · ASSIGNED → AVAILABLE" },
    { kind:"route", bag:"BAG-504", flight:"QR-711", title:"Fourth bag: C3 moves to the front.", copy:"C3 has zero bags; C1 has two and C2 has one. The least-loaded eligible belt is C3.", concept:"GREEDY CHOICE · TAKE THE CURRENT LOWEST QUEUE" },
    { kind:"route", bag:"BAG-505", flight:"AF-042", title:"Fifth bag: queue lengths tie again.", copy:"C2 and C3 each have one bag. Both beat C1, which has two. C2 wins the tie by registry order.", concept:"PRIORITY · C2 (1) → C3 (1) → C1 (2)" },
    { kind:"process", id:"C1", title:"Now watch the FIFO queues drain.", copy:"C1 removes BAG-501, the first bag that arrived on that belt. The other belt queues are untouched.", concept:"FIFO QUEUE · ENQUEUE AT REAR, DEQUEUE AT FRONT · O(1)" },
    { kind:"process", id:"C2", title:"C2 serves its first arrival.", copy:"BAG-502 entered C2 before BAG-505, so it leaves first. First in, first out.", concept:"LINKED-LIST QUEUE · PRESERVES ARRIVAL ORDER PER BELT" },
    { kind:"process", id:"C3", title:"C3 serves the released-flight bag.", copy:"BAG-504 is the only bag on C3. Release made the belt eligible; its queue decides processing order.", concept:"STATUS + FIFO · AVAILABLE BELTS PROCESS THEIR FRONT BAG" },
    { kind:"process", id:"C1", title:"C1 serves its next arrival.", copy:"BAG-503 was behind BAG-501 in C1's queue and is now at the front.", concept:"FIFO · EACH BELT HAS AN INDEPENDENT QUEUE" },
    { kind:"process", id:"C2", title:"All five bags delivered.", copy:"BAG-505 is last out of C2. The network balanced arrivals across three belts while respecting the reservation.", concept:"RESULT · 5 BAGS ROUTED · 3 BELTS USED · 5 FIFO DEQUEUES" }
  ];
  let position = -1, timer = null, paused = false, active = false;
  function setPriority(title, chosen, note) {
    const eligible = state.conveyors.map((c,i)=>({c,i})).filter(x=>x.c.status==="available").sort((a,b)=>a.c.bags.length-b.c.bags.length||a.i-b.i);
    const ranks = new Map(eligible.map((x,i)=>[x.c.id,i+1]));
    $("#priority-title").textContent = title;
    $("#priority-list").innerHTML = state.conveyors.map(c => {
      const unavailable=c.status!=="available", selected=c.id===chosen, rank=ranks.get(c.id);
      const load=unavailable?(c.status==="assigned"?"RESERVED · "+escapeHtml(c.flight):"MAINTENANCE"):"QUEUE "+c.bags.length;
      const decision=selected?"SELECTED":unavailable?"SKIP":"ELIGIBLE";
      return '<div class="priority-row '+(selected?"chosen":unavailable?"unavailable":"eligible")+'"><span class="priority-num">'+(rank?String(rank).padStart(2,"0"):"—")+'</span><span class="priority-name">'+escapeHtml(c.id)+'</span><span class="priority-load">'+load+'</span><span class="priority-state">'+decision+'</span></div>';
    }).join("");
    $("#tie-note").innerHTML = note || "<b>RULE</b><span>Scan available belts, choose the shortest queue; registration order breaks ties.</span>";
  }
  function paintStory(b,i) {
    $("#story-number").textContent=String(i+1).padStart(2,"0"); $("#story-total").textContent=String(beats.length).padStart(2,"0");
    $("#story-label").textContent=b.kind==="route"?"BAG ARRIVAL · "+b.flight:b.kind==="process"?"BAG DEPARTURE · FIFO":"FLIGHT STATUS · RESERVATION";
    $("#story-title").textContent=b.title; $("#story-copy").textContent=b.copy; $("#story-concept").textContent=b.concept;
    $("#film-progress-fill").style.width=((i+1)/beats.length*100)+"%";
    $("#film-progress").textContent="AUTOPLAY · STEP "+String(i+1).padStart(2,"0")+" OF "+String(beats.length).padStart(2,"0");
    $("#pause-demo").disabled=false; $("#pause-demo").textContent="Ⅱ Pause";
    const panel=$("#film-panel"); panel.classList.remove("is-step"); void panel.offsetWidth; panel.classList.add("is-step");
  }
  function advance() {
    if(!active||paused)return;
    const i=position+1;
    if(i>=beats.length){active=false;timer=null;document.body.classList.remove("demo-playing");$("#film-progress").textContent="WALKTHROUGH COMPLETE";$("#pause-demo").textContent="↻ Replay";render();notify("Walkthrough complete — all five bags processed.");return;}
    position=i; const b=beats[i];
    if(b.kind==="reserve"){
      const c=state.conveyors.find(x=>x.id===b.id);c.status="assigned";c.flight=b.flight;
      log(b.id+" reserved for "+b.flight+"; excluded from other-flight routing.","▣");
      setPriority("Eligibility check","",'<b>SKIPPED</b><span>'+b.id+" is reserved for "+b.flight+". Ineligible belts are excluded before comparing queue lengths.</span>");
    } else if(b.kind==="release"){
      const c=state.conveyors.find(x=>x.id===b.id);c.status="available";c.flight="";
      log(b.id+" released after "+b.flight+"; belt is available.","↻");
      setPriority("Eligibility updated","",'<b>RELEASED</b><span>'+b.id+" is available and can compete for the next bag.</span>");
    } else if(b.kind==="route"){
      const candidates=state.conveyors.map((c,n)=>({c,n})).filter(x=>x.c.status==="available").sort((a,b)=>a.c.bags.length-b.c.bags.length||a.n-b.n);
      const selected=candidates[0].c;
      setPriority(b.bag+" · "+b.flight,selected.id,'<b>WHY '+selected.id+'?</b><span>Smallest eligible queue. Equal lengths follow conveyor order: C1, then C2, then C3.</span>');
      selected.bags.push(b.bag);log(b.bag+" for "+b.flight+" → "+selected.id+"; least eligible queue.","↗");
    } else {
      const c=state.conveyors.find(x=>x.id===b.id),bag=c.bags.shift();
      if(bag){state.processed++;log(bag+" dequeued from "+c.id+" and processed.","✓");}
      setPriority("FIFO · "+b.id,"",'<b>QUEUE</b><span>Remove from the front in O(1); the next arrival waits at the front until served.</span>');
    }
    paintStory(b,i);render();timer=setTimeout(advance,2700);
  }
  function start() {
    clearTimeout(timer);active=true;paused=false;position=-1;
    state.conveyors=["C1","C2","C3"].map(id=>({id,status:"available",flight:"",bags:[]}));
    state.processed=0;state.log=[];document.body.classList.add("demo-playing");
    $("#story-number").textContent="00";$("#story-label").textContent="FIXED SCENARIO · FLIGHT 05";
    $("#story-title").textContent="Watch the routing logic work.";
    $("#story-copy").textContent="Three belts are ready. One will be reserved for a transfer flight; five bags arrive and are processed one at a time.";
    $("#story-concept").textContent="DATA STRUCTURE · CONVEYOR ARRAY + ONE FIFO QUEUE PER BELT";
    $("#film-progress").textContent="AUTOPLAY · STARTING";$("#film-progress-fill").style.width="0%";
    setPriority("System initialized","","<b>SETUP</b><span>The conveyor registry is an array. Each conveyor owns a separate FIFO bag queue.</span>");
    $("#pause-demo").disabled=false;$("#pause-demo").textContent="Ⅱ Pause";
    log("Fixed walkthrough started with three available conveyor belts.","✳");render();timer=setTimeout(advance,1400);
  }
  $("#demo-button").addEventListener("click",event=>{event.preventDefault();event.stopImmediatePropagation();start();},true);
  $("#pause-demo").addEventListener("click",event=>{
    event.preventDefault();event.stopImmediatePropagation();
    if(active&&!paused){paused=true;clearTimeout(timer);$("#film-progress").textContent="PAUSED · PRESS RESUME";$("#pause-demo").textContent="▶ Resume";}
    else if(active&&paused){paused=false;$("#film-progress").textContent="AUTOPLAY · STEP "+String(position+1).padStart(2,"0")+" OF "+String(beats.length).padStart(2,"0");$("#pause-demo").textContent="Ⅱ Pause";timer=setTimeout(advance,500);}
    else if(position>=beats.length-1)start();
  },true);
  state.conveyors=["C1","C2","C3"].map(id=>({id,status:"available",flight:"",bags:[]}));
  state.processed=0;state.log=[];active=false;
  $("#story-number").textContent="00";$("#story-total").textContent=String(beats.length).padStart(2,"0");
  $("#story-label").textContent="FIXED SCENARIO · FLIGHT 05";
  $("#story-title").textContent="Ready when you are.";
  $("#story-copy").textContent="Press Run fixed demo to watch five bags arrive, get prioritized across three belts, and leave in FIFO order.";
  $("#story-concept").textContent="DATA STRUCTURE · CONVEYOR ARRAY + ONE FIFO QUEUE PER BELT";
  $("#film-progress").textContent="READY TO PLAY";$("#film-progress-fill").style.width="0%";
  $("#pause-demo").disabled=true;$("#pause-demo").textContent="Ⅱ Pause";
  setPriority("Priority ranking snapshot","","<b>SETUP</b><span>Three belts ready. The fixed walkthrough will reserve C3, route five bags, then process each belt's FIFO queue.</span>");
  render();
})();
