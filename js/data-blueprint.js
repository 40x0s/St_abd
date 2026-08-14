/* ============================================================
   MODULE 5 — The Disassembler Blueprint
   The Reverse Engineer's Blueprint (15 slides)
   ============================================================ */
window.MODULES = window.MODULES || [];

window.MODULES.push({
id: 'blueprint',
icon: '🗺️',
color: 'pink',
title: {ar:'مخطط المهندس العكسي — فك تشفير بيئة التنفيذ والمعمارية وتدفق التحكم', en:'The Reverse Engineer\'s Blueprint — Decoding Execution, Architecture, and Control Flow'},
tagline: {ar:'من طبقة السيليكون إلى شيفرة DllMain: المعمارية والامتيازات، السجلات، صيغ Assembly، الستاك، الدوال، اتفاقيات الاستدعاء، الحلقات، وترجمة العناوين الافتراضية.',
         en:'From the silicon layer to DllMain code: architecture and privilege, registers, assembly syntax, the stack, functions, calling conventions, loops, and virtual address translation.'},
instructor: {ar:'م. عبدالكريم الباشيري', en:'Eng. Abdulkareem AlBashiri'},

lessons: [

/* ---------- Slide 1 ---------- */
{
id:'blu-1',
title:{ar:'الافتتاحية: مخطط المهندس العكسي', en:'The Reverse Engineer\'s Blueprint — Title'},
blocks:[
 {type:'p',
  ar:'الهدف: فك تشفير <b>بيئة التنفيذ (Execution Environment)</b>، و<b>معمارية المعالج (Processor Architecture)</b>، و<b>تدفق التحكم (Control Flow)</b> لأنظمة <b>x86 و x64</b>. الخريطة ثلاثية الطبقات:',
  en:'The goal: decoding the execution environment, processor architecture, and control flow of x86 and x64 systems. The map has three layers:'},
 {type:'ul', items:[
   {ar:'<b>1. مشهد المعالج (The Processor Landscape)</b> — السيليكون: الدوائر والموصلات البينية (Silicon Layer: circuits and interconnectors)، الرقاقة (Wafer).', en:'1. The Processor Landscape — silicon: circuits and interconnectors, the wafer.'},
   {ar:'<b>2. بنى الذاكرة (Memory Structures)</b> — الستاك وبياناته (Data stack).', en:'2. Memory Structures — the data stack.'},
   {ar:'<b>3. ترجمة تدفق التحكم (Translating Control Flow)</b> — آليات التحكم (Control Flow mechanisms).', en:'3. Translating Control Flow — control flow mechanisms.'},
 ]},
 {type:'note', kind:'confusing',
  ar:'التسلسل منطقي: افهم المعالج أولاً (من ينفذ؟) ← ثم الذاكرة (أين تُخزن البيانات؟) ← ثم تدفق التحكم (كيف تتخذ القرارات والحلقات؟). هذه خريطة الوحدة كاملة.',
  en:'The sequence is logical: understand the processor first (who executes?) → then memory (where is data stored?) → then control flow (how are decisions and loops made?). This is the whole module map.'},
]
},

/* ---------- Slide 2 ---------- */
{
id:'blu-2',
title:{ar:'مشهد المعمارية وفصل الامتيازات', en:'The Architecture Landscape and Privilege Separation'},
blocks:[
 {type:'cols', cols:[
   {cls:'vs-blue', title:{ar:'🎭 أوضاع التنفيذ (Execution Modes)', en:'Execution Modes'}, items:[
     {ar:'<b>Real Mode</b>: حالة 16-بت عند تشغيل الطاقة (16-bit state upon power-on).', en:'Real Mode: 16-bit state upon power-on.'},
     {ar:'<b>Protected Mode</b>: حالة 32-بت تدعم <b>الذاكرة الافتراضية والترحيل (Virtual Memory & Paging)</b>.', en:'Protected Mode: 32-bit state supporting virtual memory and paging.'},
   ]},
   {cls:'vs-red', title:{ar:'💍 الحلقات (Rings/CPL)', en:'Rings (CPL)'}, items:[
     {ar:'<b>Ring 0 (Kernel Mode)</b>: أعلى امتياز — يعدّل كل إعدادات النظام، حيث يعمل نظام التشغيل.', en:'Ring 0: highest privilege — modifies all system settings; where the OS executes.'},
     {ar:'<b>Ring 1 & 2</b>: نادراً ما تُستخدمان في الأنظمة الحديثة.', en:'Rings 1 & 2: rarely used in modern OS.'},
     {ar:'<b>Ring 3 (User Mode)</b>: أدنى امتياز — وصول مقيد، حيث تعمل التطبيقات.', en:'Ring 3: lowest privilege — restricted access; where applications run.'},
   ]},
 ]},
 {type:'note', kind:'important',
  ar:'🔥 <b>المبدأ الأساسي (Core Principle)</b>: سجل <span class="term">cs</span> يرمّز <b>مستوى الامتياز الحالي (CPL — Current Privilege Level)</b>، وهو الذي يفرض الفصل بين Ring 0 و Ring 3. (تذكر: CPL0 للنواة، CPL3 للتطبيقات).',
  en:'Core Principle: the cs register encodes the current privilege level (CPL), enforcing the separation between Ring 0 and Ring 3. (Recall: CPL0 = kernel, CPL3 = applications.)'},
]
},

/* ---------- Slide 3 ---------- */
{
id:'blu-3',
title:{ar:'عقل الآلة: مجموعة سجلات x86', en:'The Brain of the Machine: The x86 Register Set'},
blocks:[
 {type:'table', head:{ar:['الفئة','السجلات','الوظيفة'], en:['Class','Registers','Function']}, rows:[
   [{ar:'الأغراض العامة', en:'General Purpose (GPRs)'},{ar:'<span class="term">EAX</span>, <span class="term">EBX</span>, <span class="term">ECX</span>, <span class="term">EDX</span>, <span class="term">EDI</span>, <span class="term">ESI</span>', en:'EAX, EBX, ECX, EDX, EDI, ESI'},{ar:'<span class="term">ECX</span> = عداد الحلقات (Loop Counter)، <span class="term">EDI</span> = وجهة السلاسل (String Dest)، <span class="term">ESI</span> = مصدر السلاسل (String Source).', en:'ECX = loop counter, EDI = string destination, ESI = string source.'}],
   [{ar:'مراسي الذاكرة', en:'Memory Anchors'},{ar:'<span class="term">EBP</span>, <span class="term">ESP</span>', en:'EBP, ESP'},{ar:'<b>EBP</b> = مؤشر قاعدة الإطار (Base Frame Pointer)، <b>ESP</b> = مؤشر الستاك (Stack Pointer).', en:'EBP = base frame pointer, ESP = stack pointer.'}],
   [{ar:'المخرج', en:'The Director'},{ar:'<span class="term">EIP</span>', en:'EIP'},{ar:'مؤشر التعليمات (Instruction Pointer).', en:'The Instruction Pointer.'}],
   [{ar:'الحالة', en:'The State'},{ar:'<span class="term">EFLAGS</span>', en:'EFLAGS'},{ar:'حالة التنفيذ ونتائج العمليات الحسابية (Execution status and arithmetic results).', en:'Execution status and arithmetic results.'}],
   [{ar:'نظام منخفض المستوى', en:'Low-Level System'},{ar:'<span class="term">CR0</span>, <span class="term">CR3</span>, <span class="term">DR0-DR7</span>, <span class="term">MSRs</span>', en:'CR0, CR3, DR0-DR7, MSRs'},{ar:'<b>CR0</b> = مفتاح الترحيل (Paging toggle)، <b>CR3</b> = قاعدة بيانات الترحيل (Paging data base)، <b>DR0-DR7</b> = نقاط توقف عتادية (Hardware breakpoints)، <b>MSRs</b> = عدادات خاصة بالنموذج (Model-specific counters).', en:'CR0 = paging toggle, CR3 = paging data base, DR0-DR7 = hardware breakpoints, MSRs = model-specific counters.'}],
 ]},
 {type:'p', ar:'تقسيم السجل EAX (32-بت) إلى أجزاء أصغر: <span class="term">AX</span> (16-بت) ← <span class="term">AH</span> (البتات العليا 8-بت) و <span class="term">AL</span> (البتات الدنيا 8-بت).', en:'The 32-bit EAX splits into smaller parts: AX (16-bit) ← AH (high 8-bit) and AL (low 8-bit).'},
 {type:'note', kind:'important',
  ar:'🔥 لا تخلط بينها: <b>CR0/CR3 سجلات تحكم بالترحيل</b> (ستعود في ترجمة العناوين) و<b>DR0-DR7 نقاط توقف عتادية</b> (يستخدمها المصححون) و<b>MSRs</b> (مثل IA32_LSTAR من محاضرة Ring 0).',
  en:'Do not mix them up: CR0/CR3 are paging control registers (they return in address translation); DR0-DR7 are hardware breakpoints (used by debuggers); MSRs include IA32_LSTAR from the Ring 0 lecture.'},
]
},

/* ---------- Slide 4 ---------- */
{
id:'blu-4',
title:{ar:'حجر رشيد الصياغة: Intel مقابل AT&T', en:'The Syntax Rosetta Stone: Intel vs. AT&T'},
blocks:[
 {type:'cols', cols:[
   {cls:'vs-blue', title:{ar:'🪟 صيغة Intel (ويندوز/IDA Pro)', en:'Intel Syntax (Windows/IDA Pro)'}, items:[
     {ar:'المثال: <span class="term">mov ecx, [eax]</span> — الترتيب: <b>Destination, Source</b> (الوجهة أولاً).', en:'Example: mov ecx, [eax] — order: Destination, Source.'},
     {ar:'<b>بلا بادئات</b> للسجلات والقيم (no prefixes) — ويكشف العرض من السياق أو يستخدم صياغات صريحة مثل <span class="term">dword ptr</span>.', en:'No register/immediate prefixes — infers width or uses explicit casts like dword ptr.'},
   ]},
   {cls:'vs-gold', title:{ar:'🐧 صيغة AT&T (يونكس/GCC)', en:'AT&T Syntax (UNIX/GCC)'}, items:[
     {ar:'المثال: <span class="term">movl (%eax), %ecx</span> — الترتيب: <b>Source, Destination</b> (المصدر أولاً).', en:'Example: movl (%eax), %ecx — order: Source, Destination.'},
     {ar:'<b>البادئات:</b> <span class="term">%</span> للسجلات و <span class="term">$</span> للقيم الفورية. <b>مؤشرات العرض:</b> تلحق بالتعليمة (<span class="term">movl</span> للطويل، <span class="term">movb</span> للبايت).', en:'Prefixes: % for registers, $ for immediates. Width indicators appended to the instruction (movl for long, movb for byte).'},
   ]},
 ]},
 {type:'note', kind:'important',
  ar:'🔥 سؤال حتمي: "ما الفرق بين الصيغتين؟" الجواب المختصر: <b>Intel: وجهة←مصدر، بلا رموز</b>. <b>AT&T: مصدر←وجهة، % و $، ولاحقات عرض (movl/movb)</b>. وتذكر بيئة كل منهما: Windows/IDA = Intel، UNIX/GCC = AT&T.',
  en:'Inevitable question: "what is the difference?" Short answer: Intel: dest←source, no symbols. AT&T: source←dest, % and $, width suffixes (movl/movb). Remember each environment: Windows/IDA = Intel; UNIX/GCC = AT&T.'},
 {type:'note', kind:'confusing',
  ar:'خدعة لا تنسى أبداً: في AT&T إذا رأيت <span class="term">%</span> أمام شيء فهو سجل — فتذكر أن AT&T هي صاحبة "النسب المئوية" (%).',
  en:'Never-forget trick: in AT&T, % in front of something = a register — remember AT&T as the "percentage" syntax.'},
]
},

/* ---------- Slide 5 ---------- */
{
id:'blu-5',
title:{ar:'أفعال الآلة: نقل البيانات والعنونة', en:'Verbs of the Machine: Data Movement and Addressing'},
blocks:[
 {type:'h', ar:'صيغة العنونة الشهيرة: [Base + Index * Scale]', en:'The famous addressing formula: [Base + Index * Scale]'},
 {type:'code', title:'مثال الشريحة', text:
`mov esi, [_KdLogBuffer + esi * 4]
; Base  = _KdLogBuffer (start of array)
; Index = esi (current array index)
; Scale = 4    (element size in bytes)`,
  ar:'ثلاثة مكونات: العنوان الأساسي (بداية المصفوفة)، الفهرس الحالي، ومعامل الحجم (حجم العنصر بالبايت). المعالج يحسب العنوان النهائي = Base + Index×Scale.'},
 {type:'cards', cards:[
   {t:{ar:'⚡ الوصول المباشر', en:'Direct Access'}, d:{ar:'على عكس معماريات RISC التي تتطلب تسلسلات Load/Store، <b>x86 يعدّل الذاكرة مباشرة بتعليمة واحدة</b> — مثل <span class="term">inc dword ptr [eax]</span>.', en:'Unlike RISC architectures which require Load/Store sequences, x86 directly modifies memory with a single instruction — e.g., inc dword ptr [eax].'}},
   {t:{ar:'🎯 استثناء LEA', en:'The LEA Exception'}, d:{ar:'تعليمة <span class="term">LEA</span> (Load Effective Address) تستخدم صيغة الذاكرة [] لكنها <b>لا تقرأ الذاكرة أبداً</b> — تحسب العنوان <b>رياضياً فقط</b> وتخزنه في سجل.', en:'LEA (Load Effective Address) uses memory syntax [] but never actually reads memory — it purely calculates the address mathematically and stores it in a register.'}},
   {t:{ar:'🚚 النقل بالجملة', en:'Bulk Movement'}, d:{ar:'<span class="term">MOVSB/MOVSW/MOVSD</span> تستخدم ضمنياً <b>ESI (المصدر)</b> و <b>EDI (الوجهة)</b> لنسخ البيانات بالجملة، وغالباً تقترن بالبادئة <span class="term">REP</span> للتكرار.', en:'MOVSB/MOVSW/MOVSD implicitly use ESI (source) and EDI (destination) to copy data en masse, often paired with the REP prefix for looping.'}},
 ]},
 {type:'note', kind:'confusing',
  ar:'LEA vs MOV سؤال شائع: <span class="term">mov eax, [ebx]</span> = اقرأ قيمة من الذاكرة. <span class="term">lea eax, [ebx]</span> = ضع "عنوان" ebx في eax (لا لمس للذاكرة). كأنك تسأل: "كم رقم بيت صديقك؟" (LEA) مقابل "ماذا يوجد داخل بيته؟" (MOV).',
  en:'LEA vs MOV is a common question: mov eax,[ebx] = read the value from memory. lea eax,[ebx] = put the ADDRESS into eax (no memory touch). Like asking "what is your friend\'s house number?" (LEA) vs "what is inside his house?" (MOV).'},
]
},

/* ---------- Slide 6 ---------- */
{
id:'blu-6',
title:{ar:'تخفيض القوة: تحسين العمليات الحسابية', en:'Strength Reduction: Optimizing Arithmetic Operations'},
blocks:[
 {type:'quote',
  ar:'كيف تستبدل المترجمات العمليات المكلفة حسابياً بمكافئات بتّية (Bitwise) لتوفير دورات المعالج (CPU Cycles).',
  en:'How compilers replace computationally expensive operations with bitwise equivalents to save CPU cycles.'},
 {type:'cols', cols:[
   {cls:'vs-red', title:{ar:'🐢 المسار البطيء (DIV)', en:'The Slow Path (DIV)'}, items:[
     {ar:'تعليمة القسمة <span class="term">DIV</span> — <b>تكلفة دورات عالية</b> (High Cycle Cost).', en:'The DIV instruction — high cycle cost.'},
     {ar:'مثال: 01100100 (100) ÷ 2.', en:'Example: 01100100 (100) ÷ 2.'},
   ]},
   {cls:'vs-green', title:{ar:'🐇 المسار السريع (SHR)', en:'The Fast Path (SHR)'}, items:[
     {ar:'تعليمة الإزاحة لليمين <span class="term">SHR</span> (Bitwise Shift Right) — <b>تكلفة دورات منخفضة</b>.', en:'The SHR instruction (shift right) — low cycle cost.'},
     {ar:'النتيجة: 00110010 (50) — نفس القسمة بتكلفة أقل.', en:'Result: 00110010 (50) — the same division, cheaper.'},
   ]},
 ]},
 {type:'ul', items:[
   {ar:'<b>Shift Right (SHR) = قسمة على 2</b> (Dividing by 2): <span class="term">100/2 → 100&gt;&gt;1</span>.', en:'Shift Right (SHR) = dividing by 2: 100/2 becomes 100>>1.'},
   {ar:'<b>Shift Left (SHL) = ضرب في 2</b> (Multiplying by 2): <span class="term">100*2 → 100&lt;&lt;1</span>.', en:'Shift Left (SHL) = multiplying by 2: 100*2 becomes 100<<1.'},
   {ar:'<b>شذوذ الضرب (Multiplication Quirks)</b>: تعليمة <span class="term">MUL</span> تستهدف <span class="term">EAX</span> وتُخرج إلى <span class="term">EDX:EAX</span>. ضرب عددين 32-بت قد ينتج قيمة <b>64-بت تفيض إلى سجل EDX</b>.', en:'Multiplication Quirks: MUL targets EAX and outputs to EDX:EAX. Multiplying two 32-bit integers can produce a 64-bit value that spills over into EDX.'},
 ]},
 {type:'note', kind:'important',
  ar:'🔥 قاعدة ذهبية: <b>الإزاحة لليمين SHR = ÷2، والإزاحة لليسار SHL = ×2</b> — ولهذا ترى المترجم يحول القسمة على قوى 2 إلى إزاحات. وMUL: النتيجة في EDX:EAX (النصف العالي في EDX).',
  en:'Golden rule: SHR = ÷2, SHL = ×2 — that is why compilers turn division by powers of 2 into shifts. And MUL: result lands in EDX:EAX (high half in EDX).'},
]
},

/* ---------- Slide 7 ---------- */
{
id:'blu-7',
title:{ar:'مرساة الذاكرة: عمليات الستاك', en:'The Memory Anchor: Stack Operations'},
blocks:[
 {type:'ul', items:[
   {ar:'<b>البنية (Structure)</b>: منطقة ذاكرة متجاورة <b>Last-In, First-Out (LIFO)</b>.', en:'Structure: a LIFO (Last-In, First-Out) contiguous memory region.'},
   {ar:'<b>القاعدة غير البديهية (The Unintuitive Rule)</b>: الستاك <b>ينمو نحو الأسفل في الذاكرة</b> (grows downwards in memory).', en:'The Unintuitive Rule: the stack grows downwards in memory.'},
 ]},
 {type:'flow', steps:[
   {t:{ar:'PUSH', en:'PUSH'}, d:{ar:'<b>ينقص</b> مؤشر الستاك <span class="term">ESP</span> <b>بمقدار 4 بايتات</b> ثم يكتب البيانات إلى ذلك العنوان الأدنى الجديد.', en:'Decrements the stack pointer (ESP) by 4 bytes, then writes data to that new lower address.'}},
   {t:{ar:'POP', en:'POP'}, d:{ar:'يقرأ البيانات عند <span class="term">ESP</span>، ثم <b>يزيد</b> مؤشر الستاك بمقدار 4 بايتات لينكمش الستاك.', en:'Reads the data at ESP, then increments the stack pointer by 4 bytes to shrink the stack.'}},
 ]},
 {type:'note', kind:'confusing',
  ar:'لماذا ينمو للأسفل؟ تصور كوباً مقلوباً: كل PUSH يضيف طابقاً "تحت" الطابق الحالي (عنوان أقل). لذلك عند PUSH ينقص ESP (ينزل)، وعند POP يزيد (يصعد). القاعدة: <b>PUSH = نزول، POP = صعود</b>.',
  en:'Why downwards? Picture an inverted cup: each PUSH adds a floor "below" the current one (lower address). So PUSH decreases ESP (goes down) and POP increases it (goes up). Rule: PUSH = down, POP = up.'},
]
},

/* ---------- Slide 8 ---------- */
{
id:'blu-8',
title:{ar:'تشريح استدعاء الدالة', en:'The Anatomy of a Function Call'},
blocks:[
 {type:'code', title:'من C إلى Assembly', text:
`// Pseudo C:
sum = addme(x, y);

// The Prologue (establishing the frame):
push ebp
mov  ebp, esp

// The Body (EBP-relative addressing):
movsx eax, word ptr [ebp+8]   ; parameter
add   eax, ecx

// The Epilogue (restoring previous state):
mov esp, ebp
pop ebp
retn`,
  ar:'ثلاث مراحل: التمهيد (Prologue) يثبت الإطار بحفظ EBP وجعله يساوي ESP، الجسم (Body) يصل للمتغيرات عبر EBP بإزاحات، والخاتمة (Epilogue) تعيد الحالة السابقة.'},
 {type:'cards', cards:[
   {t:{ar:'⚓ EBP — مؤشر الإطار الأساسي', en:'The Base Frame Pointer (EBP)'}, d:{ar:'يُستخدم <b>كمرساة ثابتة</b> للإشارة إلى: <b>المتغيرات المحلية (إزاحات سالبة Negative Offsets)</b> و<b>المعاملات (إزاحات موجبة Positive Offsets)</b>.', en:'Used as a stable anchor to reference local variables (negative offsets) and parameters (positive offsets).'}},
   {t:{ar:'📞 تعليمة CALL', en:'The CALL Instruction'}, d:{ar:'<b>تدفع عنوان الإرجاع إلى الستاك</b> وتغير <span class="term">EIP</span> إلى هدف الدالة.', en:'Pushes the return address onto the stack and changes EIP to the function target.'}},
   {t:{ar:'🔙 تعليمة RET', en:'The RET Instruction'}, d:{ar:'<b>تفرقع قمة الستاك عائدة إلى EIP</b> لاستئناف التنفيذ.', en:'Pops the top of the stack back into EIP to resume execution.'}},
 ]},
 {type:'note', kind:'important',
  ar:'🔥 أحفظ الشكل: Prologue = push ebp; mov ebp,esp. Epilogue = mov esp,ebp; pop ebp; retn. وقاعدة الإزاحات: <b>المعاملات + (فوق EBP)، المتغيرات المحلية − (تحت EBP)</b>. وCALL/RET يديران "عنوان الإرجاع".',
  en:'Memorize the shape: Prologue = push ebp; mov ebp,esp. Epilogue = mov esp,ebp; pop ebp; retn. Offset rule: parameters + (above EBP), local variables − (below EBP). CALL/RET manage the return address.'},
]
},

/* ---------- Slide 9 ---------- */
{
id:'blu-9',
title:{ar:'قواعد الاشتباك: اتفاقيات الاستدعاء', en:'Rules of Engagement: Calling Conventions'},
blocks:[
 {type:'table', head:{ar:['الاتفاقية','تمرير المعاملات','تنظيف الستاك','قيمة الإرجاع'], en:['Convention','Parameter Passing','Stack Cleanup','Return Value']}, rows:[
   [{ar:'<span class="term">CDECL</span>','en':'CDECL'},{ar:'دفع <b>من اليمين إلى اليسار</b> (Pushed right-to-left)', en:'Pushed right-to-left'},{ar:'<b>المستدعي</b> ينظف (Caller cleans up)', en:'Caller cleans up'},{ar:'<span class="term">EAX</span>', en:'EAX'}],
   [{ar:'<span class="term">STDCALL</span>','en':'STDCALL'},{ar:'دفع من اليمين إلى اليسار', en:'Pushed right-to-left'},{ar:'<b>المستدعى</b> ينظف (Callee cleans up)', en:'Callee cleans up'},{ar:'<span class="term">EAX</span>', en:'EAX'}],
   [{ar:'<span class="term">FASTCALL</span>','en':'FASTCALL'},{ar:'<b>أول معاملين في ECX و EDX</b> والباقي على الستاك (First two in ECX & EDX, rest on stack)', en:'First two in ECX & EDX, rest on stack'},{ar:'المستدعى ينظف', en:'Callee cleans up'},{ar:'<span class="term">EAX</span>', en:'EAX'}],
 ]},
 {type:'note', kind:'important',
  ar:'🔥 <b>لماذا يهم (Why It Matters)</b>: واجهة التطبيق الثنائية <span class="term">ABI</span> تملي كيف يتفق المستدعي والمستدعى على مشاركة البيانات — <b>أي عدم تطابق يفسد الستاك (corrupts the stack)</b>. و<span class="term">Win32 APIs</span> تستخدم <b>STDCALL حصرياً تقريباً</b>. و<span class="term">Non-Volatile Registers</span>: على الدالة الحفاظ على <b>EBP, ESP, EBX, ESI, EDI</b> إذا عدّلتها.',
  en:'Why It Matters: the ABI dictates how callers and callees agree to share data — a mismatch corrupts the stack. The Windows API almost exclusively uses STDCALL. Non-Volatile Registers: a function must preserve EBP, ESP, EBX, ESI, and EDI if it modifies them.'},
 {type:'note', kind:'confusing',
  ar:'تذكر الفروقات بثلاث كلمات: <b>CDECL = Caller ينظف</b> (كلاهما يبدأ بحرف C!)، <b>STDCALL = الـ Standard لويندوز والـ Callee ينظف</b>، <b>FASTCALL = أول اثنين في السجلات (الأسرع)</b>.',
  en:'Remember with three hooks: CDECL = Caller cleans (both start with C!). STDCALL = the Windows Standard, Callee cleans. FASTCALL = first two in registers (the fastest).'},
]
},

/* ---------- Slide 10 ---------- */
{
id:'blu-10',
title:{ar:'تدفق التحكم: القرارات عبر EFLAGS', en:'Control Flow: Making Decisions with EFLAGS'},
blocks:[
 {type:'p', ar:'الدورة: تعليمة (<span class="term">CMP</span> أو <span class="term">TEST</span>) تحدّث أعلام EFLAGS ← قفزة شرطية (<span class="term">Jcc</span>) تُطلق بناءً عليها:', en:'The cycle: an instruction (CMP or TEST) updates EFLAGS → a conditional jump (Jcc) fires based on them:'},
 {type:'table', head:{ar:['العلم','المعنى'], en:['Flag','Meaning']}, rows:[
   [{ar:'<span class="term">ZF</span> (Zero Flag)', en:'ZF (Zero Flag)'},{ar:'يُضبط إذا كانت النتيجة <b>صفراً</b> (Set if result is zero).', en:'Set if the result is zero.'}],
   [{ar:'<span class="term">SF</span> (Sign Flag)', en:'SF (Sign Flag)'},{ar:'يُضبط <b>للبت الأكثر أهمية</b> (Set to most significant bit).', en:'Set to the most significant bit.'}],
   [{ar:'<span class="term">CF</span> (Carry Flag)', en:'CF (Carry Flag)'},{ar:'يُضبط عند <b>حمل غير موقّع</b> (Set on unsigned carry).', en:'Set on unsigned carry.'}],
   [{ar:'<span class="term">OF</span> (Overflow Flag)', en:'OF (Overflow Flag)'},{ar:'يُضبط عند <b>فيضان موقّع</b> (Set on signed overflow).', en:'Set on signed overflow.'}],
 ]},
 {type:'note', kind:'important',
  ar:'🔥 <b>CMP مقابل TEST</b>: <span class="term">CMP</span> <b>تطرح</b> المعاملين خلف الكواليس. <span class="term">TEST</span> تنفذ <b>AND منطقية بتّية</b>. النمط <span class="term">test edx,edx</span> يليه <span class="term">jz</span> هو الترجمة القياسية لـ <span class="term">if (edx == 0)</span>.',
  en:'CMP vs TEST: CMP subtracts operands behind the scenes. TEST performs a logical bitwise AND. The pattern test edx,edx followed by jz is the standard translation of if (edx == 0).'},
 {type:'note', kind:'confusing',
  ar:'<b>موقّع مقابل غير موقّع</b>: لغة Assembly <b>بلا نظام أنواع</b> (no type system). النوع يُستدل عليه <b>من القفزة نفسها فقط</b>: <span class="term">JA/JB</span> (Above/Below) = غير موقّع (unsigned)، و<span class="term">JG/JL</span> (Greater/Less) = موقّع (signed).',
  en:'Signed vs Unsigned: Assembly has no type system. Types are inferred purely by the jump used: JA/JB (Above/Below) = unsigned; JG/JL (Greater/Less) = signed.'},
]
},

/* ---------- Slide 11 ---------- */
{
id:'blu-11',
title:{ar:'تدفق التحكم المتقدم: Switch-Case وجداول القفز', en:'Advanced Control Flow: Switch-Cases & Jump Tables'},
blocks:[
 {type:'h', ar:'المشكلة ← الحل ← التنفيذ', en:'The Problem ← The Solution ← The Execution'},
 {type:'flow', steps:[
   {t:{ar:'المشكلة (The Problem)', en:'The Problem'}, d:{ar:'سلسلة متتابعة من <b>10 فحوصات if/else</b> تهدر دورات المعالج في مقارنة كل قيمة على حدة.', en:'A sequential sequence of 10 if/else checks wastes CPU cycles comparing every single value.'}},
   {t:{ar:'الحل (The Solution)', en:'The Solution'}, d:{ar:'المترجمات تبني <b>مصفوفة عناوين (Jump Table)</b> لقيم الحالات المتتالية.', en:'Compilers build an array of addresses (the jump table) for consecutive case values.'}},
   {t:{ar:'التنفيذ (The Execution)', en:'The Execution'}, d:{ar:'المعالج يستخدم قيمة الحالة <b>كمضاعف فهرس (index multiplier)</b> — <span class="term">jmp ds:off_100011A4[edi*4]</span> — ليقفز <b>مباشرة إلى عنوان المعالج بتعليمة واحدة</b> (في سجل الهدف EDI).', en:'The CPU uses the case value as an index multiplier — jmp ds:off_100011A4[edi*4] — to jump directly to the handler address in a single instruction (target register EDI).'}},
 ]},
 {type:'note', kind:'confusing',
  ar:'لماذا edi*4؟ لأن كل عنوان في جدول القفز حجمه 4 بايت (32-بت). فهرس الحالة × 4 = الإزاحة داخل الجدول. قفزة واحدة بدل 10 مقارنات — لهذا تسمى O(1) lookup.',
  en:'Why edi*4? Each address in the jump table is 4 bytes (32-bit). Case index × 4 = offset into the table. One jump instead of 10 comparisons — an O(1) lookup.'},
]
},

/* ---------- Slide 12 ---------- */
{
id:'blu-12',
title:{ar:'تفكيك الحلقات: وهم For وWhile', en:'Deconstructing Loops: The Illusion of For and While'},
blocks:[
 {type:'quote',
  ar:'على مستوى الآلة، <b>الحلقات غير موجودة</b>. تُنفذ بالكامل عبر مزيج من <span class="term">Jcc</span> (قفزات شرطية) و <span class="term">JMP</span> — وهي فعلياً <b>if/else مدمجة مع goto</b>.',
  en:'At the machine level, loops do not exist. They are entirely implemented using a combination of Jcc (conditional jumps) and JMP constructs. They are effectively if/else combined with goto.'},
 {type:'code', title:'قالب الحلقة في Assembly', text:
`; Setup (counter initialized to 0):
xor esi, esi

; Comparison (check if counter is 10):
cmp esi, 0Ah

; Execution Block (the loop body):
call printf

; Increment (i++):
inc esi

; Back-Edge Jump (jump less-than back to top):
jl short loc_401010`,
  ar:'خمسة مكونات لأي حلقة: التهيئة (xor esi,esi = i=0) ← المقارنة (cmp esi,0Ah = هل i=10؟) ← جسم الحلقة (call printf) ← الزيادة (inc esi = i++) ← قفزة العودة (jl = ارجع ما دام أصغر من 10).'},
 {type:'note', kind:'important',
  ar:'🔥 <b>تعليمة LOOP</b>: آلية حلقات بديلة ضمنية تنفذ كتلة كود <b>مع إنقاص ECX تلقائياً حتى يصل صفراً</b> (decrementing ECX until it hits zero).',
  en:'The LOOP Instruction: an alternative, implicit loop mechanism that executes a code block while automatically decrementing ECX until it hits zero.'},
 {type:'note', kind:'confusing',
  ar:'حين ترى في التفكيك قفزة شرطية <b>للخلف (Backward Jump)</b> إلى عنوان أعلى في الشيفرة، اعرف فوراً أنها حلقة. القفزات للأمام = if/else، والقفزات للخلف = loops. هذه قاعدة قراءة التفكيك الأشهر.',
  en:'When you see a conditional jump BACKWARD to an earlier address in the disassembly, you instantly know it is a loop. Forward jumps = if/else; backward jumps = loops. This is the most famous disassembly-reading rule.'},
]
},

/* ---------- Slide 13 ---------- */
{
id:'blu-13',
title:{ar:'ميكانيكا النظام: ترجمة العناوين الافتراضية', en:'System Mechanics: Virtual Address Translation'},
blocks:[
 {type:'p', ar:'العنوان الافتراضي المثال: <span class="term">0xBF80EE6B</span> ينقسم إلى: <b>2-بت | 9-بت | 9-بت | 12-بت</b>:', en:'The example virtual address 0xBF80EE6B splits into: 2-bit | 9-bit | 9-bit | 12-bit:'},
 {type:'code', title:'تقسيم العنوان', text:
`0xBF80EE6B
  2-bit   9-bit   9-bit    12-bit
   10     1FC     0E        E6B
   |       |       |         |
  PDPT ->  PD  ->  PT  ->  offset (physical RAM)`,
  ar:'الخطوات من الشريحة: Step 2 (CR3): يحدد قاعدة PDPT. الفهرس 10 → PDPT (جدول مؤشرات جداول الصفحات). الفهرس 1FC → Page Directory (دليل الصفحات PD). الفهرس 0E → Page Table (جدول الصفحات PT). الإزاحة E6B → تحدد عنوان الذاكرة الفيزيائية الفعلي.'},
 {type:'cols', cols:[
   {cls:'vs-blue', title:{ar:'🪞 وهم الذاكرة', en:'The Illusion of Memory'}, items:[
     {ar:'وحدة إدارة الذاكرة <span class="term">MMU</span> تترجم العناوين الافتراضية إلى فيزيائية <b>بشفافية تامة</b> (transparently).', en:'The MMU transparently translates virtual addresses to physical ones.'},
   ]},
   {cls:'vs-green', title:{ar:'🔒 عزل العمليات', en:'Process Isolation'}, items:[
     {ar:'كل عملية تُمنح <b>قيمة CR3 فريدة</b>، بما يضمن ترجمة عناوين خاصة بالعملية و<b>عزلاً كاملاً للذاكرة</b>.', en:'Every process is assigned a unique CR3 value, ensuring process-specific address translation and complete memory isolation.'},
   ]},
 ]},
 {type:'note', kind:'important',
  ar:'🔥 احفظ: <b>MMU = المترجم الشفاف</b>، و<b>CR3 الفريد لكل عملية = سر العزل</b> (ولهذا لا تستطيع عملية قراءة ذاكرة أخرى). وتسلسل الترجمة: CR3 → PDPT → PD → PT → الذاكرة الفيزيائية.',
  en:'Memorize: MMU = the transparent translator; the unique per-process CR3 = the secret of isolation (why one process cannot read another\'s memory). Translation chain: CR3 → PDPT → PD → PT → physical RAM.'},
]
},

/* ---------- Slide 14 ---------- */
{
id:'blu-14',
title:{ar:'التطور: الانتقال إلى معمارية x64', en:'The Evolution: Moving to x64 Architecture'},
blocks:[
 {type:'table', head:{ar:['الوجه','x86 (32-بت)','x64 (64-بت)'], en:['Aspect','x86 (32-bit)','x64 (64-bit)']}, rows:[
   [{ar:'السجلات العامة', en:'GPRs'},{ar:'<b>8 سجلات</b> (EAX…)', en:'8 GPRs (EAX)'},{ar:'<b>18 سجل</b> كما وردت في الشريحة (RAX, R8-R15)', en:'18 GPRs as listed on the slide (RAX, R8-R15)'}],
   [{ar:'تمرير المعاملات', en:'Parameter passing'},{ar:'عبر الستاك (STDCALL/CDECL) — Stack-based', en:'Stack-based (STDCALL/CDECL)'},{ar:'عبر السجلات: <span class="term">RCX, RDX, R8, R9</span> ثم الستاك — Register-based', en:'Register-based (RCX, RDX, R8, R9, then stack)'}],
   [{ar:'مؤشر الإطار', en:'Frame pointer'},{ar:'<b>EBP يُستخدم بصرامة</b> (rigidly used)', en:'EBP rigidly used'},{ar:'<b>RBP يُعامل كسجل عام</b>؛ الوصول للستاك يعتمد على <span class="term">RSP</span>', en:'RBP treated as a general register; stack access relies on RSP'}],
 ]},
 {type:'h', ar:'ميزتان جديدتان في x64', en:'Two new x64 features'},
 {type:'cards', cards:[
   {t:{ar:'📍 العنونة النسبية لـ RIP', en:'RIP-Relative Addressing'}, d:{ar:'x64 يقدم تعليمات تشير للبيانات <b>نسبياً إلى RIP</b> (مؤشر التعليمات). هذا يسهل أصلاً الكود المستقل عن الموقع <b>Position-Independent Code</b> — مثل <span class="term">mov rax, [rip]</span>.', en:'x64 introduces instructions that reference data relative to RIP (the instruction pointer). This natively facilitates position-independent code — e.g., mov rax, [rip].'}},
   {t:{ar:'📏 العناوين القانونية', en:'Canonical Addresses'}, d:{ar:'رغم أن العناوين الافتراضية بعرض 64-بت، فإن المعالجات الحالية تنفذ <b>48-بت فقط</b>. العنوان الصالح يجب أن تطابق بتاته <b>48-63 البت 47</b> (كلها أصفار أو كلها آحاد). <b>قراءة عنوان غير قانوني تُطلق استثناء CPU</b>.', en:'Though virtual addresses are 64 bits wide, current processors implement only 48 bits. A valid address must have bits 48-63 match bit 47 (all 0s or all 1s). Dereferencing a non-canonical address triggers a CPU exception.'}},
 ]},
 {type:'note', kind:'important',
  ar:'🔥 ملاحظة دقة: الشريحة كتبت "18 GPRs" بينما المعيار الرسمي لـ x86-64 هو <b>16 سجل عام</b> (RAX, RBX, RCX, RDX, RSI, RDI, RBP, RSP, R8–R15). <b>في الاختبار اكتب ما في الشريحة (18)</b>، واعرف أن الصحيح المعياري 16 — هذه ملاحظة تستحق الذكر.',
  en:'Accuracy note: the slide says "18 GPRs" while the official x86-64 standard defines 16 general-purpose registers (RAX, RBX, RCX, RDX, RSI, RDI, RBP, RSP, R8-R15). For the exam, write what the slide says (18); just know the standard count is 16.'},
 {type:'note', kind:'confusing',
  ar:'لماذا 48-بت فقط؟ توفير في العتاد: 2⁴⁸ = 256 تيرابايت — كافية جداً اليوم. وقاعدة الـ Canonical: البتات العليا (48-63) يجب أن تكون "نسخة" من البت 47، وإلا فالعنوان غير صالح ويسبب Exception.',
  en:'Why only 48 bits? Hardware economy: 2⁴⁸ = 256 TB — plenty today. The canonical rule: the top bits (48-63) must be a "copy" of bit 47; otherwise the address is invalid and causes an exception.'},
]
},

/* ---------- Slide 15 ---------- */
{
id:'blu-15',
title:{ar:'التوليف: تطبيق مخطط المفكك (DllMain)', en:'Synthesis: The Disassembler\'s Blueprint Applied (DllMain)'},
blocks:[
 {type:'code', title:'تفكيك DllMain (مختصر من الشريحة)', text:
`DllMain proc
  push ebp
  mov  ebp, esp
  sub  esp, 139h              ; reserve space (PROCESSENTRY32)
  mov  [ebp-4], ecx
  mov  [ebp-8], edx
  cmp  dword ptr [ebp+0Ch], 1
  jnz  short loc_48105F
  push 2
  call CreateToolhelp32Snapshot
  mov  [ebp-134h], eax
  cmp  [ebp-134h], -1
  jz   short loc_48105F
  mov  dword ptr [ebp-12Ch], 128h
  push lea eax, [ebp-12Ch]
  push [ebp-134h]
  call Process32First
loc_40103C:
  test eax, eax
  jz   short loc_401058
  push offset aExplorer_exe   ; "explorer.exe"
  push lea eax, [ebp-108h]
  call _stricmp
  add  esp, 8
  test eax, eax
  jnz  short loc_40104C
  mov  eax, [ebp-124h]
  mov  [ebp-8], eax
  jmp  short loc_401058
loc_40104C:
  push lea eax, [ebp-12Ch]
  push [ebp-134h]
  call Process32Next
  test eax, eax
  jnz  short loc_40103C
loc_401058:
  push [ebp-134h]
  call CloseHandle
loc_48105F:
  xor  eax, eax
  mov  esp, ebp
  pop  ebp
  retn 0Ch
DllMain endp`,
  ar:'هذه هي "اللوحة النهائية" — تطبيق كل ما تعلمناه على كود حقيقي.'},
 {type:'h', ar:'قراءة المحللين الثلاث', en:'The three analyst readings'},
 {type:'cards', cards:[
   {t:{ar:'🏗️ تمهيد الدالة وحجز الستاك', en:'Function Prologue & Stack Allocation'}, d:{ar:'<span class="term">push ebp; mov ebp,esp; sub esp,139h</span> — <b>حجز مساحة لبنية PROCESSENTRY32</b> على الستاك.', en:'push ebp; mov ebp,esp; sub esp,139h — reserving space for a PROCESSENTRY32 structure.'}},
   {t:{ar:'🕵️ تقنية التهرب', en:'Evasion Technique'}, d:{ar:'<span class="term">sidt fword ptr [ebp-8]</span> — <b>قراءة عنوان قاعدة IDT للكشف عن الافتراضية (Virtualization) أو الصناديق الرملية (Sandboxing)</b>، ثم مقارنته مع <span class="term">8963F406h</span> و <span class="term">ja short loc_401080</span>.', en:'sidt fword ptr [ebp-8] — reading the IDT base address to detect virtualization or sandboxing, then comparing with 8963F406h and ja short loc_401080.'}},
   {t:{ar:'🔁 تدفق التحكم والسلاسل', en:'Control Flow & Strings'}, d:{ar:'<b>حلقة while قياسية</b> تبحث في قائمة العمليات عن <span class="term">"explorer.exe"</span> — عبر Process32First / Process32Next و_stricmp.', en:'A standard while loop searching the process list for "explorer.exe" — via Process32First / Process32Next and _stricmp.'}},
 ]},
 {type:'quote',
  ar:'توليف المهندس العكسي: بتراكب المعرفة عن الستاك، وميكانيكا النظام، واتفاقيات الاستدعاء، وحلقات تدفق التحكم — <b>يذوب كود الآلة الخام إلى نية مطوّر واضحة</b>.',
  en:'The Reverse Engineer\'s Synthesis: by layering knowledge of the stack, system mechanisms, calling conventions, and control-flow loops, raw machine code dissolves into clear developer intent.'},
 {type:'note', kind:'important',
  ar:'🔥 أهم ثلاث لقطات في هذا الكود: <b>1)</b> sub esp,139h = حجز بنية PROCESSENTRY32. <b>2)</b> sidt = تقنية تهرب تكشف الـ VM/Sandbox بقراءة قاعدة IDT. <b>3)</b> الحلقة: Process32First/Next + _stricmp("explorer.exe") = البحث عن العملية. هذه الشريحة هي "سؤال التحليل الشامل" المرشح.',
  en:'The three key shots: 1) sub esp,139h = reserving a PROCESSENTRY32 structure. 2) sidt = an evasion technique detecting VM/sandbox by reading the IDT base. 3) the loop: Process32First/Next + _stricmp("explorer.exe") = hunting the process. This slide is the candidate "full analysis question".'},
]
},

],
expected: [
 {q:{ar:'ما أوضاع التنفيذ؟ وما المبدأ الأساسي لفصل الامتيازات؟', en:'What are the execution modes? What is the core privilege-separation principle?'}, a:{ar:'Real Mode (16-بت عند التشغيل) وProtected Mode (32-بت مع ذاكرة افتراضية وترحيل). الحلقات: Ring 0 أعلى امتياز (النواة)، Ring 1&2 نادراً، Ring 3 أدنى (التطبيقات). المبدأ: سجل cs يرمّز CPL (مستوى الامتياز الحالي) فيفرض الفصل بين Ring 0 وRing 3.', en:'Real Mode (16-bit at power-on) and Protected Mode (32-bit with virtual memory and paging). Rings: 0 = highest (kernel), 1&2 = rarely used, 3 = lowest (applications). Principle: the cs register encodes the CPL, enforcing Ring 0/Ring 3 separation.'}},
 {q:{ar:'صنّف سجلات x86: عامة، مراسي، مخرج، حالة، نظام.', en:'Classify x86 registers: GPRs, anchors, director, state, system.'}, a:{ar:'عامة: EAX, EBX, ECX (عداد حلقات), EDX, EDI (وجهة سلاسل), ESI (مصدر سلاسل). مراسي: EBP (قاعدة الإطار), ESP (مؤشر الستاك). المخرج: EIP. الحالة: EFLAGS. النظام: CR0 (مفتاح الترحيل), CR3 (قاعدة الترحيل), DR0-DR7 (نقاط توقف عتادية), MSRs. والتقسيم: EAX←AX←AH/AL.', en:'GPRs: EAX, EBX, ECX (loop counter), EDX, EDI (string dest), ESI (string source). Anchors: EBP (base frame pointer), ESP (stack pointer). Director: EIP. State: EFLAGS. System: CR0 (paging toggle), CR3 (paging data base), DR0-DR7 (hardware breakpoints), MSRs. Splitting: EAX←AX←AH/AL.'}},
 {q:{ar:'قارن صيغة Intel مع AT&T.', en:'Compare Intel vs AT&T syntax.'}, a:{ar:'Intel (Windows/IDA): mov ecx,[eax] — الوجهة أولاً (Destination, Source)، بلا بادئات، يستدل على العرض أو dword ptr. AT&T (UNIX/GCC): movl (%eax),%ecx — المصدر أولاً (Source, Destination)، % للسجلات و$ للقيم، ولاحقات عرض (movl/movb).', en:'Intel (Windows/IDA): mov ecx,[eax] — Destination,Source; no prefixes; infers width or uses dword ptr. AT&T (UNIX/GCC): movl (%eax),%ecx — Source,Destination; % for registers, $ for immediates; width suffixes (movl/movb).'}},
 {q:{ar:'اشرح صيغة [Base + Index * Scale] واستثناء LEA.', en:'Explain [Base + Index * Scale] and the LEA exception.'}, a:{ar:'مثال: mov esi,[_KdLogBuffer + esi*4] — الأساس (بداية المصفوفة) + الفهرس + المقياس (حجم العنصر). LEA تستخدم [] لكنها لا تقرأ الذاكرة أبداً — تحسب العنوان رياضياً فقط. وMOVSB/MOVSW/MOVSD تستخدم ESI/EDI للنقل بالجملة مع REP. وx86 يعدل الذاكرة مباشرة (inc dword ptr [eax]) بلا Load/Store.', en:'Example: mov esi,[_KdLogBuffer + esi*4] — base (array start) + index + scale (element size). LEA uses [] but never reads memory — it only calculates the address. MOVSB/MOVSW/MOVSD use ESI/EDI for bulk copies with REP. x86 modifies memory directly (inc dword ptr [eax]) with no Load/Store.'}},
 {q:{ar:'ما هو تخفيض القوة؟ وما شذوذ MUL؟', en:'What is strength reduction? What is the MUL quirk?'}, a:{ar:'استبدال العمليات المكلفة بمكافئات بتّية: DIV (مكلف) ← SHR (رخيص) — 100/2 → 100>>1، وSHL للضرب ×2. شذوذ MUL: تستهدف EAX وتُخرج إلى EDX:EAX — ضرب 32-بت قد يفيض إلى EDX.', en:'Replacing expensive ops with bitwise equivalents: DIV (costly) → SHR (cheap) — 100/2 becomes 100>>1; SHL multiplies by 2. MUL quirk: targets EAX, outputs EDX:EAX — 32-bit multiplication can spill into EDX.'}},
 {q:{ar:'كيف يعمل PUSH وPOP؟ وإلى أين ينمو الستاك؟', en:'How do PUSH and POP work? Which way does the stack grow?'}, a:{ar:'الستاك LIFO متجاور وينمو نحو الأسفل. PUSH: ينقص ESP بمقدار 4 بايتات ثم يكتب البيانات في العنوان الأدنى. POP: يقرأ عند ESP ثم يزيده 4 بايتات.', en:'The stack is contiguous LIFO and grows downwards. PUSH: decrements ESP by 4 bytes, then writes data at the new lower address. POP: reads at ESP, then increments it by 4 bytes.'}},
 {q:{ar:'اشرح تشريح الدالة: Prologue/Body/Epilogue، ودور CALL/RET وEBP.', en:'Explain the function anatomy: Prologue/Body/Epilogue, CALL/RET, and EBP.'}, a:{ar:'Prologue: push ebp; mov ebp,esp (تثبيت الإطار). Body: وصول عبر EBP (المعاملات بإزاحات + والمتغيرات المحلية بإزاحات −). Epilogue: mov esp,ebp; pop ebp; retn. CALL تدفع عنوان الإرجاع وتغير EIP. RET تفرقع القمة إلى EIP.', en:'Prologue: push ebp; mov ebp,esp. Body: EBP-relative access (parameters +, locals −). Epilogue: mov esp,ebp; pop ebp; retn. CALL pushes the return address and changes EIP. RET pops the top back into EIP.'}},
 {q:{ar:'قارن CDECL / STDCALL / FASTCALL. وما السجلات Non-Volatile؟', en:'Compare CDECL/STDCALL/FASTCALL. What are the non-volatile registers?'}, a:{ar:'CDECL: دفع يمين-إلى-يسار، المستدعي ينظف، الإرجاع في EAX. STDCALL: نفس الدفع لكن المستدعى ينظف — وتستخدمها Win32 APIs حصرياً تقريباً. FASTCALL: أول معاملين في ECX وEDX والباقي ستاك، المستدعى ينظف. أي عدم تطابق ABI يفسد الستاك. Non-Volatile (يجب الحفاظ عليها): EBP, ESP, EBX, ESI, EDI.', en:'CDECL: right-to-left, caller cleans, EAX returns. STDCALL: same push, callee cleans — used almost exclusively by Win32 APIs. FASTCALL: first two in ECX & EDX, rest on stack, callee cleans. An ABI mismatch corrupts the stack. Non-volatile (must preserve): EBP, ESP, EBX, ESI, EDI.'}},
 {q:{ar:'اشرح الأعلام الأربعة، والفرق بين CMP وTEST، والنمط الشهير.', en:'Explain the four flags, CMP vs TEST, and the famous pattern.'}, a:{ar:'ZF (النتيجة صفر)، SF (بت الإشارة)، CF (حمل غير موقّع)، OF (فيضان موقّع). CMP تطرح خلف الكواليس، TEST تنفذ AND بتّية. النمط test edx,edx + jz = الترجمة القياسية لـ if(edx==0). ولا نظام أنواع في Assembly — النوع يُستدل من القفزة: JA/JB غير موقّع، JG/JL موقّع.', en:'ZF (result zero), SF (sign bit), CF (unsigned carry), OF (signed overflow). CMP subtracts behind the scenes; TEST does a bitwise AND. The pattern test edx,edx + jz = the standard if(edx==0). No type system — types are inferred by the jump: JA/JB unsigned, JG/JL signed.'}},
 {q:{ar:'كيف يعمل جدول القفز في Switch-Case؟', en:'How does a switch-case jump table work?'}, a:{ar:'بدل سلسلة if/else، المترجم يبني مصفوفة عناوين للقيم المتتالية. المعالج يستخدم قيمة الحالة كمضاعف فهرس: jmp ds:off_100011A4[edi*4] — قفزة مباشرة للمعالج بتعليمة واحدة (edi*4 لأن كل عنوان 4 بايت).', en:'Instead of an if/else chain, the compiler builds an address array for consecutive values. The CPU uses the case value as an index multiplier: jmp ds:off_100011A4[edi*4] — a direct jump in one instruction (edi*4 because each address is 4 bytes).'}},
 {q:{ar:'كيف تُمثل الحلقات على مستوى الآلة؟ وما تعليمة LOOP؟', en:'How are loops represented at machine level? What is LOOP?'}, a:{ar:'الحلقات غير موجودة — إنها Jcc + JMP (if/else مع goto). المكونات: تهيئة (xor esi,esi) ← مقارنة (cmp esi,0Ah) ← جسم (call printf) ← زيادة (inc esi) ← قفزة عودة (jl). وLOOP: تنفيذ كتلة مع إنقاص ECX تلقائياً حتى الصفر. القفزات للخلف = حلقات.', en:'Loops do not exist — they are Jcc + JMP (if/else with goto). Components: setup (xor esi,esi) → compare (cmp esi,0Ah) → body (call printf) → increment (inc esi) → back-edge jump (jl). LOOP: executes a block while decrementing ECX to zero. Backward jumps = loops.'}},
 {q:{ar:'اشرح ترجمة العنوان الافتراضي 0xBF80EE6B وسر العزل.', en:'Explain translating 0xBF80EE6B and the secret of isolation.'}, a:{ar:'التقسيم: 2-بت (10) | 9-بت (1FC) | 9-بت (0E) | 12-بت (E6B). CR3 يحدد قاعدة PDPT ← 10 يفهرس PDPT ← 1FC يفهرس Page Directory ← 0E يفهرس Page Table ← E6B إزاحة تحدد الذاكرة الفيزيائية. الـ MMU يترجم بشفافية، وكل عملية لها CR3 فريد = عزل كامل للذاكرة.', en:'Split: 2-bit (10) | 9-bit (1FC) | 9-bit (0E) | 12-bit (E6B). CR3 locates the PDPT base → 10 indexes the PDPT → 1FC indexes the Page Directory → 0E indexes the Page Table → E6B offsets into physical RAM. The MMU translates transparently; each process gets a unique CR3 = complete memory isolation.'}},
 {q:{ar:'ما أبرز تغييرات x64؟', en:'What are the main x64 changes?'}, a:{ar:'السجلات: من 8 GPRs إلى المجموعة الجديدة (RAX, R8-R15) — الشريحة تذكر 18. المعاملات: من الستاك إلى السجلات (RCX, RDX, R8, R9 ثم الستاك). EBP الصارم ← RBP سجل عام والوصول عبر RSP. ميزات جديدة: عنونة RIP-Relative (كود مستقل عن الموقع، mov rax,[rip]) والعناوين القانونية (48-بت مستخدمة، والبتات 48-63 يجب أن تطابق البت 47 وإلا استثناء CPU).', en:'Registers: 8 GPRs → the new set (RAX, R8-R15); the slide lists 18. Parameters: stack → registers (RCX, RDX, R8, R9, then stack). Rigid EBP → RBP as a general register with RSP-based access. New: RIP-relative addressing (position-independent code, mov rax,[rip]) and canonical addresses (48 bits used; bits 48-63 must match bit 47 or a CPU exception).'}},
 {q:{ar:'حلل كود DllMain: ما التقنيات الثلاث الظاهرة؟', en:'Analyze the DllMain code: what three techniques appear?'}, a:{ar:'1) Prologue وحجز ستاك: push ebp; mov ebp,esp; sub esp,139h — حجز مساحة لبنية PROCESSENTRY32. 2) تهرب: sidt fword ptr [ebp-8] يقرأ قاعدة IDT لكشف الافتراضية/Sandboxing (مقارنة بـ 8963F406h وja). 3) حلقة while قياسية تبحث عن "explorer.exe" عبر Process32First/Process32Next و_stricmp. الخلاصة: بتراكب معرفة الستاك والميكانيكا والاتفاقيات والحلقات يذوب الكود الخام إلى نية واضحة.', en:'1) Prologue & stack allocation: push ebp; mov ebp,esp; sub esp,139h — reserving a PROCESSENTRY32 structure. 2) Evasion: sidt fword ptr [ebp-8] reads the IDT base to detect virtualization/sandboxing (compared to 8963F406h with ja). 3) A standard while loop hunting "explorer.exe" via Process32First/Process32Next and _stricmp. Synthesis: layering stack, system mechanics, conventions, and loops dissolves raw code into clear developer intent.'}},
],
});
