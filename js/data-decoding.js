/* ============================================================
   MODULE 1 — Decoding the Machine
   An Introduction to Reverse Engineering (15 slides)
   ============================================================ */
window.MODULES = window.MODULES || [];

window.MODULES.push({
id: 'decoding',
icon: '🧩',
color: 'cyan',
title: {ar:'فك شيفرة الآلة — مقدمة في الهندسة العكسية', en:'Decoding the Machine — An Introduction to Reverse Engineering'},
tagline: {ar:'الطريق من الشيفرة الثنائية (Binary) إلى فهم سلوك البرنامج: خطوط الإنتاج، الأنظمة، المعالجات، وأدوات المهندس العكسي.',
         en:'The path from raw binary to understanding program behavior: pipelines, operating systems, CPUs, and the reverse engineer\'s toolkit.'},
instructor: {ar:'م. عبدالكريم الباشيري', en:'Eng. Abdulkareem AlBashiri'},

lessons: [

/* ---------- Slide 1 ---------- */
{
id:'dec-1',
title:{ar:'الافتتاحية: ما هي الهندسة العكسية؟', en:'Decoding the Machine — Title & Pipeline Overview'},
blocks:[
 {type:'p',
  ar:'هذه المقدمة تؤسس للفكرة المركزية: الهندسة العكسية (Reverse Engineering) هي عملية تحويل <span class="term">RAW BINARY INPUT</span> (ملف ثنائي خام غير مفهوم) عبر <span class="term">DISASSEMBLY UNIT</span> (وحدة التفكيك) إلى <span class="term">DISASSEMBLED LOGIC OUTPUT</span> (منطق مفكَّك قابل للقراءة). أي: من أصفار وآحاد لا معنى لها → إلى تعليمات Assembly مفهومة.',
  en:'This introduction establishes the core idea: Reverse Engineering transforms RAW BINARY INPUT through the DISASSEMBLY UNIT into DISASSEMBLED LOGIC OUTPUT — from meaningless zeros and ones into readable assembly logic.'},
 {type:'flow', steps:[
   {t:{ar:'المدخل: الملف الثنائي الخام', en:'Input'}, d:{ar:'أصفار وآحاد (Raw Binary Input) — الملف التنفيذي كما هو على القرص.', en:'Raw binary input — the executable exactly as it sits on disk.'}},
   {t:{ar:'المعالجة: وحدة التفكيك', en:'Processing'}, d:{ar:'Disassembly Unit — المحرك الذي يفكك الملف: محمّل مفكك (Disassembled Loader) يقرأ البنية، مفكك ترميز (Disassembled Encoder) يعيد بناء الأقسام، وتوحيد البيانات (Data Unification) لربط كل شيء في صورة واحدة.', en:'The Disassembly Unit — the engine that breaks the file apart: a disassembled loader reads the structure, a disassembled encoder rebuilds sections, and data unification ties it all together.'}},
   {t:{ar:'المخرج: المنطق المفكك', en:'Output'}, d:{ar:'Disassembled Logic Output — تعليمات وبيانات مفهومة (قابلية قراءة Readability وقابلية نقل Portability) يستطيع المحلل قراءتها وتحليلها.', en:'Disassembled Logic Output — readable, portable logic that the analyst can understand and analyze.'}},
 ]},
 {type:'note', kind:'important',
  ar:'احفظ التعريف: الهندسة العكسية = تحويل Binary (غير مفهوم) → Logic مفهوم عبر التفكيك Disassembly. هذا هو جوهر المقرر كله.',
  en:'Memorize the definition: Reverse engineering = converting an unreadable binary into understandable logic via disassembly. This is the heart of the whole course.'},
 {type:'note', kind:'confusing',
  ar:'ليه نهتم أصلاً؟ لأن البرنامج الذي يصلنا (ملف .exe مثلاً) لا يحمل شيفرته المصدرية، فقط التعليمات المترجمة. المهندس العكسي يعيد بناء الفهم منها — مثل من يحلل وصفة أكل من الطبق النهائي بدون الوصفة الأصلية.',
  en:'Why do we care? Because the program we receive (.exe) has no source code — only compiled instructions. The reverse engineer reconstructs understanding from them — like figuring out a recipe from the finished dish.'},
]
},

/* ---------- Slide 2 ---------- */
{
id:'dec-2',
title:{ar:'خط الإنتاج: نية الإنسان مقابل تنفيذ الآلة', en:'The Translation Pipeline: Human Intent vs. Machine Execution'},
blocks:[
 {type:'h', ar:'مسار الترجمة (Compilation) — من الإنسان إلى الآلة', en:'The Compilation path — human to machine'},
 {type:'flow', steps:[
   {t:{ar:'1) الشيفرة المصدرية', en:'Source Code'}, d:{ar:'Source Code (C/C++) — ما يكتبه المبرمج.', en:'Source Code (C/C++) — what the programmer writes.'}},
   {t:{ar:'2) المترجم', en:'Compiler'}, d:{ar:'Compiler — يحول المصدر إلى Machine Code.', en:'The compiler converts source into machine code.'}},
   {t:{ar:'3) شيفرة الآلة', en:'Machine Code'}, d:{ar:'Machine Code (Unreadable Binary) — أصفار وآحاد لا يفهمها الإنسان مباشرة.', en:'Machine Code (unreadable binary) — bits a human cannot directly read.'}},
 ]},
 {type:'h', ar:'مسار الهندسة العكسية (Reverse Engineering) — من الآلة إلى الإنسان', en:'The Reverse Engineering path — machine to human'},
 {type:'cols', cols:[
   {cls:'vs-blue', title:{ar:'🔧 المفكك Disassembler', en:'Disassembler'}, items:[
     {ar:'يحول شيفرة الآلة إلى <b>لغة التجميع (Assembly)</b> — تمثيل شبه حرفي للتعليمات.', en:'Converts machine code into Assembly language — a near-literal representation of the instructions.'},
     {ar:'<b>دقة عالية</b> (High-accuracy Machine Code representation).', en:'High-accuracy representation of machine code.'},
   ]},
   {cls:'vs-green', title:{ar:'🪄 مفكك الترجمة Decompiler', en:'Decompiler'}, items:[
     {ar:'يحاول إعادة بناء شيفرة مصدرية تقريبية (Approximated Source Code, e.g., C#).', en:'Attempts to reconstruct approximated source code (e.g., C#).'},
     {ar:'ممتاز مع لغات <b>.NET</b> — يعيد بناءها بدقة عالية.', en:'Excellent for .NET languages — reconstructs them with high accuracy.'},
   ]},
 ]},
 {type:'note', kind:'important',
  ar:'القاعدة الذهبية من الملاحظة: بينما يعيد المفككون بناء لغات <span class="term">.NET</span> بدقة عالية، فإن تفكيك <span class="term">C/C++</span> مجرد <b>تقريب</b>. <b>الحقيقة المطلقة (Ultimate Ground Truth) هي دائماً لغة التجميع Assembly التي يعطيها المفكك Disassembler</b>.',
  en:'The golden rule from the note: while decompilers reconstruct .NET languages with high accuracy, C/C++ decompilation is an approximation. The ultimate ground truth is ALWAYS the Assembly language provided by the disassembler.'},
 {type:'note', kind:'confusing',
  ar:'الفرق ببساطة: <b>Disassembler</b> = يقرأ التعليمات كما هي حرفياً (1:1) لذلك دقيق. <b>Decompiler</b> = "يخمّن" كيف كان شكل الكود الأصلي، لذلك مع C/C++ النتيجة تقريبية وممكن تكون غلط. في الاختبار: إذا سألوك "ما هو الأدق؟" الجواب دائماً: <b>Assembly من الـ Disassembler</b>.',
  en:'The difference simply: the Disassembler reads instructions literally (1:1), so it is exact. The Decompiler "guesses" what the original code looked like, so with C/C++ the result is approximate and may be wrong. Exam rule: the most accurate is always the Assembly from the disassembler.'},
]
},

/* ---------- Slide 3 ---------- */
{
id:'dec-3',
title:{ar:'المسارح الخمسة للهندسة العكسية', en:'The Five Theaters of Reverse Engineering'},
blocks:[
 {type:'p', ar:'الهندسة العكسية تُستخدم في خمسة مجالات رئيسية (Theaters):', en:'Reverse engineering is applied in five main fields (theaters):'},
 {type:'cards', cards:[
   {t:{ar:'🦠 تحليل البرمجيات الخبيثة', en:'Malware Analysis'}, d:{ar:'تحليل استاتيكي/ديناميكي (Static/Dynamic) لاستخراج مؤشرات الاختراق <span class="term">IOCs</span>، كتابة قواعد <span class="term">YARA/Sigma</span> لأنظمة <span class="term">EDR</span>، وبناء أدوات فك تشفير فدية <span class="term">Ransomware Decrypters</span>.', en:'Static/Dynamic analysis to extract IOCs, write YARA/Sigma rules for EDRs, and build ransomware decrypters.'}},
   {t:{ar:'💥 تطوير الثغرات والاستغلال', en:'Vulnerability & Exploit Dev'}, d:{ar:'اكتشاف عيوب الذاكرة (Memory Flaws) لإطلاق استغلالات ثنائية (Binary Exploits)، إما لاختراق الأنظمة أو لترقيع الفجوات الأمنية (Patch Security Gaps).', en:'Discovering memory flaws to trigger binary exploits, either to breach systems or patch security gaps.'}},
   {t:{ar:'🔓 كسر البرمجيات', en:'Software Cracking'}, d:{ar:'التلاعب بفحوصات الترخيص (License Checks) واختبار آليات حماية <span class="term">DRM</span> ضد القرصنة.', en:'Manipulating license checks and testing DRM protection mechanisms against piracy.'}},
   {t:{ar:'📱 أمن تطبيقات الجوال', en:'Mobile App Security'}, d:{ar:'تحليل الشبكة والشيفرة المصدرية لمنصتي <span class="term">iOS/Android</span> لترقيع الثغرات.', en:'Network and source code analysis for iOS/Android platforms to patch vulnerabilities.'}},
   {t:{ar:'🔌 أمن البرمجيات الثابتة وإنترنت الأشياء', en:'Firmware & IoT Security'}, d:{ar:'استخراج وتحليل الشيفرة منخفضة المستوى المدمجة مباشرة في مكونات العتاد (Hardware Components).', en:'Extracting and analyzing low-level code embedded directly in hardware components.'}},
 ]},
 {type:'note', kind:'tip',
  ar:'للحفظ السريع: اربط كل مسرح بأداته — Malware → YARA/IOCs، Exploit → Memory flaws، Cracking → DRM/License، Mobile → iOS/Android، IoT → Firmware/Hardware.',
  en:'Quick memorization: link each theater to its keyword — Malware → YARA/IOCs, Exploit → Memory flaws, Cracking → DRM/License, Mobile → iOS/Android, IoT → Firmware/Hardware.'},
]
},

/* ---------- Slide 4 ---------- */
{
id:'dec-4',
title:{ar:'نظام ويندوز البيئي: كيف يتكلم البرنامج مع نظام التشغيل', en:'The Windows Ecosystem: How Software Speaks to the OS'},
blocks:[
 {type:'flow', steps:[
   {t:{ar:'التطبيق (السطح)', en:'Application (The Surface)'}, d:{ar:'البرنامج الذي يشغّله المستخدم — مثل لعبة أو متصفح. هو السطح الظاهر فقط.', en:'The program the user runs — the visible surface only.'}},
   {t:{ar:'واجهة برمجة تطبيقات ويندوز', en:'Windows API'}, d:{ar:'طبقة مكتبات الوساطة: <span class="term">KERNEL32.DLL</span> (إدارة الذاكرة والعمليات)، <span class="term">USER32.DLL</span> (واجهة المستخدم)، <span class="term">NTDLL.DLL</span> (البوابة للنواة)، <span class="term">ADVAPI32.DLL</span> (الريجستري والأمان). البرنامج يطلب من ويندوز عبر هذه المكتبات.', en:'The mediation libraries: KERNEL32.DLL (memory & processes), USER32.DLL (UI), NTDLL.DLL (gateway to kernel), ADVAPI32.DLL (registry & security). The program asks Windows through these.'}},
   {t:{ar:'النواة والعتاد', en:'Hardware / OS Core'}, d:{ar:'النواة تنفذ الطلب فعلياً وتصل للعتاد.', en:'The kernel actually executes the request and touches hardware.'}},
 ]},
 {type:'note', kind:'important',
  ar:'<b>الريجستري (The Registry)</b>: قاعدة بيانات "الجهاز العصبي المركزي" (Central Nervous System) تحمل الإعدادات الأساسية، بيانات الأمان، وإعدادات المستخدم.',
  en:'The Registry: the "central nervous system" database holding core settings, security data, and user configurations.'},
 {type:'quote',
  ar:'الرؤية الجوهرية: المهندسون العكسيون يتتبعون استدعاءات API لاستنتاج سلوك التطبيق دون الحاجة للشيفرة المصدرية — يراقبون بالضبط كيف يطلب التطبيق من ويندوز التصرف نيابة عنه.',
  en:'Key Insight: Reverse engineers track API calls to deduce an application\'s behavior without needing the source code — monitoring exactly how it asks Windows to act on its behalf.'},
 {type:'note', kind:'confusing',
  ar:'تخيّل التطبيق زبوناً في مطعم: لا يدخل المطبخ بنفسه، بل يطلب من النادل (Windows API) الذي يوصل الطلب للطباخ (Kernel/Hardware). المحلل يسمع "الطلبات" (API calls) ويفهم نية الزبون بدون ما يقرأ أفكاره (الـ source code).',
  en:'Imagine the app as a restaurant customer: it never enters the kitchen itself — it orders through the waiter (Windows API) who passes the order to the chef (Kernel/Hardware). The analyst listens to the orders (API calls) and infers intent without reading minds (source code).'},
]
},

/* ---------- Slide 5 ---------- */
{
id:'dec-5',
title:{ar:'تشريح التنفيذ: العملية مقابل الخيط', en:'Anatomy of Execution: Process vs. Thread'},
blocks:[
 {type:'cols', cols:[
   {cls:'vs-blue', title:{ar:'⚙️ العملية The Process', en:'The Process'}, items:[
     {ar:'برنامج <b>ستاتيكي</b> (static) يتحول إلى عملية <b>ديناميكية</b> عندما يخصص له نظام التشغيل <b>ذاكرة</b> ويعطيه <b><span class="term">PID</span></b> (معرّف العملية).', en:'A static program becomes a dynamic process when the OS allocates it memory and a PID.'},
     {ar:'تملك مساحة ذاكرة وموارد خاصة بها (Memory Space, Resources).', en:'It owns its own memory space and resources.'},
   ]},
   {cls:'vs-green', title:{ar:'🧵 الخيوط The Threads', en:'The Threads'}, items:[
     {ar:'أصغر وحدات التنفيذ وأخفها وزناً (smallest, lightweight units of execution).', en:'The smallest, lightweight units of execution.'},
     {ar:'تتشارك ذاكرة العملية نفسها لكنها تنفذ المهام <b>باستقلالية</b> (Independent Execution Flows).', en:'They share the process\'s memory but execute tasks independently.'},
   ]},
 ]},
 {type:'note', kind:'important',
  ar:'للحفظ: <b>Process</b> = حاوية (ذاكرة + PID + موارد). <b>Thread</b> = عامل داخل الحاوية (يشارك الذاكرة، ينفذ مستقلاً).',
  en:'Memorize: Process = container (memory + PID + resources). Thread = worker inside the container (shares memory, executes independently).'},
]
},

/* ---------- Slide 6 ---------- */
{
id:'dec-6',
title:{ar:'خريطة الذاكرة: بناء الستاك والهيب', en:'The Memory Landscape: Structuring the Stack and Heap'},
blocks:[
 {type:'cols', cols:[
   {cls:'vs-blue', title:{ar:'📚 الستاك The Stack', en:'The Stack'}, items:[
     {ar:'بنية <span class="term">LIFO</span> (Last In, First Out) — آخر ما يدخل أول ما يخرج.', en:'LIFO (Last In, First Out) structure.'},
     {ar:'يخزن <b>أنواع القيم (Value Types)</b> والعناوين (addresses) — مثل <span class="term">byte</span>, <span class="term">short</span>, <span class="term">int</span>, والمؤشرات (pointers).', en:'Stores value types and addresses — byte, short, int, and pointers.'},
     {ar:'<b>سريع، صارم، منظم</b> (Fast, rigid, orderly).', en:'Fast, rigid, orderly.'},
   ]},
   {cls:'vs-gold', title:{ar:'🗃️ الهيب The Heap', en:'The Heap'}, items:[
     {ar:'يخزن <b>أنواع المراجع (Reference Types)</b> — عناقيد بيانات ديناميكية غير منظمة (Dynamic, unstructured data clusters).', en:'Stores reference types — dynamic, unstructured data clusters.'},
     {ar:'مراجعه (References) تعيش في الستاك — أي الستاك يحمل "العنوان" والهيب يحمل "البيت".', en:'Its references live in the Stack — the stack holds the "address", the heap holds the "house".'},
   ]},
 ]},
 {type:'note', kind:'confusing',
  ar:'مثال يثبّت الفكرة: كائن كبير (مثل صورة أو نص طويل) يوضع في <b>Heap</b>، والمتغير الصغير الذي "يشير" إليه يوضع في <b>Stack</b>. الستاك مثل فهرس مكتبة صغير ومرتب، والهيب مثل المستودع الكبير الفوضوي.',
  en:'Example: a big object (image, long string) lives in the Heap; the small variable pointing to it lives in the Stack. The stack is a small ordered library index; the heap is the big messy warehouse.'},
]
},

/* ---------- Slide 7 ---------- */
{
id:'dec-7',
title:{ar:'مساحة عمل المعالج: معمارية x86 (32-بت)', en:'The CPU\'s Workspace: x86 32-Bit Architecture'},
blocks:[
 {type:'p', ar:'سجلات (Registers) المعالج في معمارية 32-بت تنقسم ثلاث مجموعات:', en:'The CPU registers in the 32-bit architecture split into three groups:'},
 {type:'table', head:{ar:['المجموعة','السجل','الوظيفة'], en:['Group','Register','Function']}, rows:[
   [{ar:'الأغراض العامة', en:'General Purpose'},{ar:'<span class="term">EAX</span>','en':'EAX'},{ar:'العمليات الحسابية وقيم الإرجاع (Arithmetic / Return values)', en:'Arithmetic / Return values'}],
   [{ar:'الأغراض العامة', en:'General Purpose'},{ar:'<span class="term">EBX</span>','en':'EBX'},{ar:'عمليات عامة (General operations)', en:'General operations'}],
   [{ar:'الأغراض العامة', en:'General Purpose'},{ar:'<span class="term">ECX</span>','en':'ECX'},{ar:'عداد الحلقات (Loop Counter)', en:'Loop Counter'}],
   [{ar:'الأغراض العامة', en:'General Purpose'},{ar:'<span class="term">EDX</span>','en':'EDX'},{ar:'عمليات حسابية (Arithmetic)', en:'Arithmetic'}],
   [{ar:'المؤشرات والفهارس', en:'Pointers & Indexes'},{ar:'<span class="term">ESI</span>','en':'ESI'},{ar:'عنوان المصدر (Source address)', en:'Source address'}],
   [{ar:'المؤشرات والفهارس', en:'Pointers & Indexes'},{ar:'<span class="term">EDI</span>','en':'EDI'},{ar:'عنوان الوجهة (Destination address)', en:'Destination address'}],
   [{ar:'المؤشرات والفهارس', en:'Pointers & Indexes'},{ar:'<span class="term">EBP</span>','en':'EBP'},{ar:'قاعدة الستاك (Stack Base)', en:'Stack Base'}],
   [{ar:'المؤشرات والفهارس', en:'Pointers & Indexes'},{ar:'<span class="term">ESP</span>','en':'ESP'},{ar:'قمة الستاك (Stack Top)', en:'Stack Top'}],
   [{ar:'التحكم', en:'Control'},{ar:'<span class="term">EIP</span>','en':'EIP'},{ar:'مؤشر التعليمة التالية — <b>حرج للاستغلالات</b> (Next Instruction Pointer — Critical for exploits)', en:'Next Instruction Pointer — Critical for exploits'}],
   [{ar:'التحكم', en:'Control'},{ar:'<span class="term">EFLAGS</span>','en':'EFLAGS'},{ar:'أعلام الحالة (مثل علم الصفر Zero Flag)', en:'Status flags (e.g., Zero Flag)'}],
 ]},
 {type:'note', kind:'important',
  ar:'🔥 أهم سجلين للاختبار: <b>EIP</b> (يشير للتالي — التحكم فيه = التحكم في التنفيذ، ولهذا "حرج للاستغلالات") و<b>EFLAGS</b> (فيه ZF الذي سنستخدمه لاحقاً لتجاوز فحوصات الترخيص!). احفظ أيضاً: EAX للقيم الراجعة، ECX عداد الحلقات، EBP/ESP للستاك.',
  en:'Two most exam-critical registers: EIP (points to the next instruction — controlling it means controlling execution, hence "critical for exploits") and EFLAGS (contains ZF which we will later use to bypass license checks!). Also memorize: EAX returns values, ECX counts loops, EBP/ESP manage the stack.'},
 {type:'note', kind:'confusing',
  ar:'طريقة حفظ: ESI = S من Source (مصدر)، EDI = D من Destination (وجهة)، ESP = S من Stack Pointer، EBP = B من Base، EIP = I من Instruction. الحرف الأوسط هو المفتاح!',
  en:'Memorization trick: ESI = S for Source, EDI = D for Destination, ESP = S for Stack pointer, EBP = B for Base, EIP = I for Instruction. The middle letter is the key!'},
]
},

/* ---------- Slide 8 ---------- */
{
id:'dec-8',
title:{ar:'لغة الآلة: تعليمات التجميع الأساسية', en:'The Language of the Machine: Essential Assembly'},
blocks:[
 {type:'table', head:{ar:['الفئة','التعليمة','المعنى'], en:['Category','Instruction','Meaning']}, rows:[
   [{ar:'نقل البيانات', en:'Data Movement'},{ar:'<span class="term">MOV</span>','en':'MOV'},{ar:'انقل قيمة إلى سجل/عنوان (Move value to register/address)', en:'Move value to register/address'}],
   [{ar:'نقل البيانات', en:'Data Movement'},{ar:'<span class="term">PUSH</span>','en':'PUSH'},{ar:'ادفع بيانات إلى قمة الستاك (Push data to Stack top)', en:'Push data to Stack top'}],
   [{ar:'نقل البيانات', en:'Data Movement'},{ar:'<span class="term">POP</span>','en':'POP'},{ar:'أزل بيانات من قمة الستاك (Remove data from Stack top)', en:'Remove data from Stack top'}],
   [{ar:'تدفق التحكم', en:'Control Flow'},{ar:'<span class="term">CALL</span>','en':'CALL'},{ar:'نفّذ دالة (Execute function)', en:'Execute function'}],
   [{ar:'تدفق التحكم', en:'Control Flow'},{ar:'<span class="term">JMP</span>','en':'JMP'},{ar:'قفزة غير مشروطة (Unconditional jump)', en:'Unconditional jump'}],
   [{ar:'تدفق التحكم', en:'Control Flow'},{ar:'<span class="term">JNZ</span>','en':'JNZ'},{ar:'اقفز إذا كان علم الصفر (ZF) = 0', en:'Jump if Zero Flag (ZF) = 0'}],
   [{ar:'تدفق التحكم', en:'Control Flow'},{ar:'<span class="term">RET</span>','en':'RET'},{ar:'ارجع إلى العنوان الموجود بقمة الستاك (Return to address at Stack top)', en:'Return to address at Stack top'}],
   [{ar:'حساب ومنطق', en:'Arithmetic & Logic'},{ar:'<span class="term">ADD/SUB</span>','en':'ADD/SUB'},{ar:'جمع/طرح (Addition/Subtraction)', en:'Addition/Subtraction'}],
   [{ar:'حساب ومنطق', en:'Arithmetic & Logic'},{ar:'<span class="term">MUL/DIV</span>','en':'MUL/DIV'},{ar:'ضرب/قسمة (Multiplication/Division)', en:'Multiplication/Division'}],
   [{ar:'حساب ومنطق', en:'Arithmetic & Logic'},{ar:'<span class="term">INC/DEC</span>','en':'INC/DEC'},{ar:'زيادة/إنقاص بمقدار 1 (Increment/Decrement by 1)', en:'Increment/Decrement by 1'}],
   [{ar:'حساب ومنطق', en:'Arithmetic & Logic'},{ar:'<span class="term">TEST</span>','en':'TEST'},{ar:'عملية AND منطقية (Logical AND operation)', en:'Logical AND operation'}],
 ]},
 {type:'note', kind:'important',
  ar:'احفظ التصنيف الثلاثي: Data Movement / Control Flow / Arithmetic & Logic — وكيف أن JNZ مشروطة بعلم ZF. هذا يظهر لاحقاً في تجاوز فحص الترخيص.',
  en:'Memorize the 3 categories (Data Movement / Control Flow / Arithmetic & Logic) and note that JNZ depends on the ZF flag — this reappears later in the license-bypass trick.'},
]
},

/* ---------- Slide 9 ---------- */
{
id:'dec-9',
title:{ar:'المرحلة 1: جمع المعلومات الاستاتيكية', en:'Phase 1: Static Information Gathering'},
blocks:[
 {type:'p', ar:'ثلاث أدوات أساسية في أول مرحلة فحص للملف:', en:'Three essential tools in the first file-inspection phase:'},
 {type:'cards', cards:[
   {t:{ar:'📦 CFF Explorer', en:'CFF Explorer'}, d:{ar:'يطلّ داخل ملفات <span class="term">PE</span>. يحلل حالة 32/64-بت ويعرض <b>Import Directory</b> ليكشف أي واجهات Windows API يستدعيها التطبيق.', en:'Peering into PE files. Analyzes 32/64-bit status and exposes the Import Directory to reveal which Windows APIs the app calls.'}},
   {t:{ar:'🧪 Detect It Easy (DIE)', en:'Detect It Easy (DIE)'}, d:{ar:'صائد الحزم (Packers). يحلل الـ <b>Entropy</b> (الإنتروبيا) لكشف خوارزميات الضغط/التغليف (مثل <span class="term">UPX</span>) ويستخرج السلاسل النصية (strings) بحثاً عن مؤشرات خبيثة.', en:'Hunting for Packers. Analyzes entropy to detect packing algorithms (e.g., UPX) and extracts strings for malicious indicators.'}},
   {t:{ar:'🧾 HxD (محرر Hex)', en:'HxD (Hex Editor)'}, d:{ar:'يعرض البيانات الخام. يحرر Hexadecimal/ASCII مباشرة ويتحقق من <b>Magic Numbers</b> (مثل <span class="term">4D 5A</span> لملفات <span class="term">MZ/PE</span>).', en:'Viewing raw data. Edits hexadecimal/ASCII directly and verifies Magic Numbers (e.g., \'4D 5A\' for MZ/PE files).'}},
 ]},
 {type:'note', kind:'important',
  ar:'🔥 اسئلة الاختبار تحب هذا الجدول: <b>CFF</b> = PE + Imports، <b>DIE</b> = Entropy + Packers + Strings، <b>HxD</b> = Hex + Magic Numbers (MZ = 4D 5A). وترتيب المراحل: Phase 1 جمع معلومات ثابتة ← Phase 2 تفكيك ← Phase 3 تنقيح ديناميكي.',
  en:'Exam favorite: CFF = PE + Imports, DIE = Entropy + Packers + Strings, HxD = Hex + Magic Numbers (MZ = 4D 5A). Phase order: 1) static gathering → 2) disassembly → 3) dynamic debugging.'},
 {type:'note', kind:'confusing',
  ar:'ما معنى <b>Entropy</b> هنا؟ قياس "عشوائية" البيانات. الملفات المضغوطة/المشفرة تبدو عشوائية (entropy عالية)، أما الكود العادي فله أنماط متكررة (entropy منخفضة). DIE يقيس هذا ليحكم: ملف معبأ أم لا.',
  en:'What does Entropy mean here? A measure of data randomness. Compressed/encrypted files look random (high entropy); normal code has repeating patterns (low entropy). DIE measures this to decide: packed or not.'},
]
},

/* ---------- Slide 10 ---------- */
{
id:'dec-10',
title:{ar:'المرحلة 2: التفكيك واستعادة الشيفرة', en:'Phase 2: Disassembly & Decompilation'},
blocks:[
 {type:'cols', cols:[
   {cls:'vs-blue', title:{ar:'🏋️ IDA Pro (حامل الأثقال)', en:'IDA Pro (The Heavy Lifter)'}, items:[
     {ar:'يولّد <b>رسوماً بيانية شاملة لتدفق التحكم</b> في الـ Assembly (control flow graphs).', en:'Generates comprehensive assembly control flow graphs.'},
     {ar:'ميزة <span class="term">F5</span>: تفكيك تقريبي إلى Pseudocode شبيه بلغة C.', en:'F5 approximate decompilation to C-like pseudocode.'},
     {ar:'يدعم البرمجة المتقدمة عبر <span class="term">IDAPython</span>.', en:'Supports advanced scripting via IDAPython.'},
   ]},
   {cls:'vs-green', title:{ar:'🧬 dnSpy (متخصص .NET)', en:'dnSpy (The .NET Specialist)'}, items:[
     {ar:'أداة مخصصة لتطبيقات <b>.NET Framework</b>.', en:'Dedicated tool for .NET framework applications.'},
     {ar:'يولّد شيفرة <b>C#</b> مفككة نظيفة وعالية الدقة.', en:'Generates highly accurate, clean C# decompiled source code.'},
     {ar:'يسمح بتصحيح الأخطاء والتلاعب المباشر ببنية الشيفرة المصدرية (debugging & manipulation of the source structure).', en:'Allows direct debugging and manipulation of the source structure.'},
   ]},
 ]},
 {type:'note', kind:'tip',
  ar:'قاعدة الاختيار في الاختبار: ملف C#/.NET → <b>dnSpy</b>. ملف C/C++ أصلي → <b>IDA Pro</b>. وإذا ذُكر F5 أو IDAPython → IDA Pro فوراً.',
  en:'Selection rule: C#/.NET file → dnSpy. Native C/C++ file → IDA Pro. If F5 or IDAPython is mentioned → IDA Pro immediately.'},
]
},

/* ---------- Slide 11 ---------- */
{
id:'dec-11',
title:{ar:'المرحلة 3: التنقيح الديناميكي والتحكم في التنفيذ', en:'Phase 3: Dynamic Debugging & Execution Control'},
blocks:[
 {type:'h', ar:'الخطوات الثلاث للتحكم في التنفيذ', en:'The 3 steps of execution control'},
 {type:'flow', steps:[
   {t:{ar:'1) ضع نقطة توقف (Set Breakpoint — F2)', en:'Set Breakpoint (F2)'}, d:{ar:'علّم عنوان ذاكرة محدداً (مثلاً: نقطة فحص الترخيص License Check) لإيقاف التنفيذ قبل اللحظة الحرجة مباشرة.', en:'Mark a specific memory address (e.g., a license verification check) to pause execution right before the critical moment.'}},
   {t:{ar:'2) تتبع خطوة بخطوة (Step Through — F8/F7)', en:'Step Through (F8/F7)'}, d:{ar:'اضغط <span class="term">F8</span> لتنفيذ سطراً بسطر، مع مراقبة سجلات المعالج وذاكرة الـ Dump تتحدث لحظياً.', en:'Press F8 to execute line-by-line, watching the CPU registers and memory dump update in real-time.'}},
   {t:{ar:'3) عدّل العلم (Modify the Flag)', en:'Modify the Flag'}, d:{ar:'غيّر علم الصفر <span class="term">ZF</span> من 0 إلى 1 في لوحة السجلات. قلب هذا العلم يجبر أمر <span class="term">JNZ</span> (Jump Not Zero) على أخذ المسار المعاكس، متجاوزاً الحاجز.', en:'Change the Zero Flag (ZF) from 0 to 1 in the register panel. Flipping this flag forces a JNZ (Jump Not Zero) command to take the opposite path, bypassing the block.'}},
 ]},
 {type:'code', title:'مثال تجاوز فحص الترخيص', text:
`MOV EAX,[EBP-4]      ; load license value
CMP EAX,0            ; compare with 0
JNZ loc_B            ; if not zero -> jump to "failed"
; ZF=0 (Take Jump)  -> LICENSE FAILED
; ZF=1 (Bypass)     -> ACCESS GRANTED`,
  ar:'الشيفرة تقارن قيمة الترخيص بالصفر. عادة: إذا كانت القيمة صفراً يكون الترخيص مرفوضاً وJNZ يأخذ مسار الفشل. المحلل يقلب ZF إلى 1 يدوياً، فيأخذ JNZ المسار المعاكس → "ACCESS GRANTED" (تم منح الوصول).'},
 {type:'note', kind:'important',
  ar:'🔥 هذا السيناريو (F2 → F8 → قلب ZF لتجاوز License Check) من أكثر أسئلة الاختبار تكراراً. احفظ الترتيب والنتيجة: قلب العلم = تجاوز الفحص = ACCESS GRANTED.',
  en:'This scenario (F2 → F8 → flip ZF to bypass a license check) is one of the most repeated exam questions. Memorize the order and outcome: flipping the flag = bypass = ACCESS GRANTED.'},
]
},

/* ---------- Slide 12 ---------- */
{
id:'dec-12',
title:{ar:'بيئة لينكس: استطلاع سطر الأوامر', en:'The Linux Ecosystem: Command Line Reconnaissance'},
blocks:[
 {type:'code', title:'أوامر الاستطلاع الأساسية', text:
`> file target_bin
    Determines the file type and format based on magic numbers.
> strings target_bin
    Extracts all readable, unencrypted ASCII/Unicode text from the binary.
> hexdump -C target_bin   (or xxd)
    Displays the raw binary content in a structured hexadecimal grid.
> strace ./target_bin
    Traces OS system calls during runtime to monitor network and file actions.
> ltrace ./target_bin
    Traces application library calls dynamically during execution.`,
  ar:'خمسة أوامر ذهبية: <b>file</b> يحدد نوع الملف عبر Magic Numbers، <b>strings</b> يستخرج النصوص المقروءة، <b>hexdump -C</b> (أو xxd) يعرض المحتوى الخام في شبكة هكس، <b>strace</b> يتتبع استدعاءات النظام (System Calls) وقت التشغيل لمراقبة الشبكة والملفات، و<b>ltrace</b> يتتبع استدعاءات المكتبات (Library Calls) ديناميكياً.'},
 {type:'note', kind:'confusing',
  ar:'الفرق بين strace وltrace (سؤال متكرر!): <b>strace</b> = يرى استدعاءات النظام نفسها (System Calls بين البرنامج والنواة). <b>ltrace</b> = يرى استدعاءات المكتبات المشتركة (Library Calls مثل printf من libc).',
  en:'strace vs ltrace (recurring question!): strace = sees raw system calls (program ↔ kernel). ltrace = sees shared library calls (e.g., printf from libc).'},
]
},

/* ---------- Slide 13 ---------- */
{
id:'dec-13',
title:{ar:'أطر الأدوات المتقدمة في لينكس', en:'Advanced Linux Tooling Frameworks'},
blocks:[
 {type:'cards', cards:[
   {t:{ar:'🐉 Ghidra', en:'Ghidra'}, d:{ar:'قوة NSA مفتوحة المصدر. تتميز بواجهة رسومية <span class="term">GUI</span>، تفكيك استاتيكي شامل، وقدرة <b>Decompiling</b> عالية الكفاءة، وإمكانيات برمجة متقدمة (Scripting).', en:'The NSA\'s Open-Source Powerhouse. Features a GUI, comprehensive static disassembly, highly capable decompiling, and advanced scripting capabilities.'}},
   {t:{ar:'⚡ Radare2 (r2)', en:'Radare2 (r2)'}, d:{ar:'البديل الطرفي (Terminal-Based). مفكك ومصحح أخطاء خاطف وسريع يعمل بالأوامر، مفضَّل لكفاءة العمل بلوحة المفاتيح فقط بدون واجهة رسومية.', en:'The Terminal-Based Alternative. A lightning-fast, command-driven disassembler and debugger, favored for keyboard-only efficiency without a GUI.'}},
   {t:{ar:'🐛 GDB', en:'GDB'}, d:{ar:'المصحح الكلاسيكي. مصحح سطر أوامر لينكس القياسي للتنفيذ الديناميكي. أوامره الشهيرة: <span class="term">disas</span>, <span class="term">br</span>, <span class="term">r</span> (فكك، نقطة توقف، تشغيل).', en:'The Classic Debugger. The standard Linux command-line debugger for dynamic execution. Famous commands: disas, br, r (disassemble, breakpoint, run).'}},
 ]},
 {type:'note', kind:'tip',
  ar:'للربط السريع: Ghidra = GUI أمريكي حكومي (NSA)، Radare2 = بدون واجهة/لوحة مفاتيح، GDB = مصحح كلاسيكي بأوامر disas/br/r.',
  en:'Quick links: Ghidra = GUI + NSA, Radare2 = keyboard-only/no GUI, GDB = classic debugger with disas/br/r.'},
]
},

/* ---------- Slide 14 ---------- */
{
id:'dec-14',
title:{ar:'التوليف: ترسانة المهندس العكسي', en:'Synthesis: The Reverse Engineer\'s Arsenal'},
blocks:[
 {type:'p', ar:'كل الأدوات تتجمع في مصفوفة واحدة حسب نوع التحليل والنظام:', en:'All tools come together in one matrix by analysis type and platform:'},
 {type:'table', head:{ar:['نوع التحليل','أدوات ويندوز','أدوات لينكس'], en:['Analysis Type','Windows Tools','Linux Tools']}, rows:[
   [{ar:'<b>تحليل استاتيكي (Static)</b>', en:'Static Analysis'},{ar:'<span class="term">CFF Explorer</span> · <span class="term">Detect It Easy (DIE)</span> · <span class="term">HxD</span> · <span class="term">IDA Pro</span> · <span class="term">dnSpy</span>', en:'CFF Explorer · Detect It Easy (DIE) · HxD · IDA Pro · dnSpy'},{ar:'<span class="term">file</span> · <span class="term">strings</span> · <span class="term">hexdump</span> · <span class="term">Ghidra</span> · <span class="term">Radare2</span>', en:'file · strings · hexdump · Ghidra · Radare2'}],
   [{ar:'<b>تحليل ديناميكي (Dynamic)</b>', en:'Dynamic Analysis'},{ar:'<span class="term">x64dbg</span>', en:'x64dbg'},{ar:'<span class="term">strace</span> · <span class="term">ltrace</span> · <span class="term">GDB</span>', en:'strace · ltrace · GDB'}],
 ]},
 {type:'note', kind:'important',
  ar:'🔥 احفظ التقسيم: Static = فحص بدون تشغيل (قراءة البنية والكود). Dynamic = مع تشغيل البرنامج (تتبع التنفيذ). x64dbg هو نظير IDA الديناميكي في ويندوز.',
  en:'Memorize the split: Static = inspecting without running (reading structure/code). Dynamic = while running (tracing execution). x64dbg is Windows\' dynamic counterpart to IDA.'},
]
},

/* ---------- Slide 15 ---------- */
{
id:'dec-15',
title:{ar:'وصايا المهندس العكسي الثلاث', en:'The Reverse Engineer\'s Mandate'},
blocks:[
 {type:'flow', steps:[
   {t:{ar:'1) أتقن المعمارية (Master the Architecture)', en:'Master the Architecture'}, d:{ar:'لا يمكنك عكس ما لا تفهمه. التحليل الحقيقي يتطلب طلاقة عميقة في <b>واجهات نظام التشغيل APIs</b>، <b>بنى العمليات Processes</b>، و<b>سجلات المعالج CPU Registers</b>.', en:'You cannot reverse what you do not understand. True analysis requires deep fluency in OS APIs, process structures, and CPU registers.'}},
   {t:{ar:'2) تلاعب بالتدفق (Manipulate the Flow)', en:'Manipulate the Flow'}, d:{ar:'سواء كنت تتجاوز رخصة DRM أو تفكك فدية (Ransomware)، الهدف واحد دائماً: <b>رسم خريطة التنفيذ والتحكم به</b> عبر الذاكرة وأعلام الحالة (Memory & Status Flags).', en:'Whether bypassing a DRM license or defusing ransomware, the objective is always the same — mapping and controlling the execution flow via memory and status flags.'}},
   {t:{ar:'3) أمسك الأداة الصحيحة (Wield the Right Tool)', en:'Wield the Right Tool'}, d:{ar:'التحليل الاستاتيكي يبني الخريطة؛ التنقيح الديناميكي يبحر في التضاريس. المتمكن يتنقل بسهولة بين <b>الواجهات الرسومية GUIs</b>، <b>مفككات الترجمة Decompilers</b>، و<b>واجهات سطر الأوامر CLI</b>.', en:'Static analysis builds the map; dynamic debugging navigates the terrain. A master effortlessly pivots between GUIs, decompilers, and command-line interfaces.'}},
 ]},
 {type:'note', kind:'confusing',
  ar:'هذه الشريحة هي "خلاصة المقرر" — غالباً يأتي سؤال "ما هي الوصايا الثلاث؟" أو "أكمل: You cannot reverse what you do not ______" والجواب: understand.',
  en:'This slide is the "course summary" — a classic question is "what are the 3 mandates?" or "complete: You cannot reverse what you do not ______" → understand.'},
]
},

],
expected: [
 {q:{ar:'عرّف الهندسة العكسية بجملة واحدة.', en:'Define reverse engineering in one sentence.'}, a:{ar:'عملية تحويل ملف ثنائي خام (Raw Binary Input) غير مفهوم، عبر وحدة التفكيك، إلى منطق مفكك قابل للقراءة (Disassembled Logic Output) لفهم سلوك البرنامج بدون الشيفرة المصدرية.', en:'The process of converting an unreadable raw binary, via a disassembly unit, into readable disassembled logic to understand program behavior without source code.'}},
 {q:{ar:'ما هي الحقيقة المطلقة (Ground Truth) في التحليل العكسي؟ ولماذا؟', en:'What is the ultimate ground truth in reverse engineering, and why?'}, a:{ar:'لغة التجميع Assembly من الـ Disassembler — لأن الـ Decompiler يعيد بناء تقريبي فقط خصوصاً مع C/C++، بينما الـ Disassembler يمثل التعليمات بدقة حرفية (عالية الدقة). أما .NET فالتفكيك يعيدها بدقة عالية.', en:'The Assembly language from the disassembler — because the decompiler only approximates (especially for C/C++), while the disassembler represents instructions with high fidelity. For .NET, decompilers reconstruct with high accuracy.'}},
 {q:{ar:'عدّد المسارح الخمسة للهندسة العكسية مع مثال من كل مسرح.', en:'List the five theaters of reverse engineering with an example keyword each.'}, a:{ar:'1) Malware Analysis (استخراج IOCs، كتابة YARA/Sigma، بناء Ransomware Decrypters). 2) Vulnerability & Exploit Dev (عيوب الذاكرة → Binary Exploits). 3) Software Cracking (فحوصات الترخيص وDRM). 4) Mobile App Security (iOS/Android). 5) Firmware & IoT Security (كود مدمج في العتاد).', en:'1) Malware Analysis (IOCs, YARA/Sigma, ransomware decrypters). 2) Vulnerability & Exploit Dev (memory flaws → binary exploits). 3) Software Cracking (license checks, DRM). 4) Mobile App Security (iOS/Android). 5) Firmware & IoT Security (code embedded in hardware).'}},
 {q:{ar:'ما الفرق بين Process و Thread؟', en:'What is the difference between a Process and a Thread?'}, a:{ar:'العملية: برنامج ستاتيكي يتحول ديناميكي عندما يخصص له النظام ذاكرة و PID. الخيوط: أصغر وحدات التنفيذ، تتشارك ذاكرة العملية وتنفذ المهام باستقلالية.', en:'Process: a static program becomes dynamic when the OS allocates it memory and a PID. Threads: the smallest units of execution, sharing the process memory while executing tasks independently.'}},
 {q:{ar:'ما الفرق بين Stack و Heap؟', en:'What is the difference between the Stack and the Heap?'}, a:{ar:'الستاك: LIFO، يخزن Value Types والعناوين، سريع صارم منظم. الهيب: يخزن Reference Types، عناقيد ديناميكية غير منظمة، ومراجعه تعيش في الستاك.', en:'Stack: LIFO, stores value types and addresses, fast/rigid/orderly. Heap: stores reference types, dynamic unstructured clusters whose references live in the stack.'}},
 {q:{ar:'ما وظيفة كل من: EAX، ECX، ESI، EDI، EBP، ESP، EIP، EFLAGS؟', en:'What is the function of EAX, ECX, ESI, EDI, EBP, ESP, EIP, EFLAGS?'}, a:{ar:'EAX: حساب/قيم إرجاع. EBX: عمليات عامة. ECX: عداد حلقات. EDX: حساب. ESI: عنوان المصدر. EDI: عنوان الوجهة. EBP: قاعدة الستاك. ESP: قمة الستاك. EIP: مؤشر التعليمة التالية (حرج للاستغلالات). EFLAGS: أعلام الحالة (مثل ZF).', en:'EAX: arithmetic/return. EBX: general. ECX: loop counter. EDX: arithmetic. ESI: source. EDI: destination. EBP: stack base. ESP: stack top. EIP: next instruction pointer (critical for exploits). EFLAGS: status flags (e.g., ZF).'}},
 {q:{ar:'صنّف: MOV/PUSH/POP وCALL/JMP/JNZ/RET وADD/MUL/TEST.', en:'Classify MOV/PUSH/POP, CALL/JMP/JNZ/RET, ADD/MUL/TEST.'}, a:{ar:'نقل البيانات: MOV, PUSH, POP. تدفق التحكم: CALL, JMP, JNZ (يقفز إذا ZF=0), RET. حساب ومنطق: ADD/SUB, MUL/DIV, INC/DEC, TEST (AND منطقي).', en:'Data movement: MOV, PUSH, POP. Control flow: CALL, JMP, JNZ (jumps if ZF=0), RET. Arithmetic & logic: ADD/SUB, MUL/DIV, INC/DEC, TEST (logical AND).'}},
 {q:{ar:'قارن بين الأدوات الثلاث: CFF Explorer وDIE وHxD.', en:'Compare the three tools: CFF Explorer, DIE, and HxD.'}, a:{ar:'CFF: يفتش ملفات PE، يحلل 32/64-بت ويعرض Import Directory لمعرفة الـ APIs. DIE: يحلل Entropy لكشف الحزم (مثل UPX) ويستخرج strings. HxD: محرر Hex يعدّل البيانات ويتحقق من Magic Numbers (4D 5A لملفات MZ/PE).', en:'CFF: peers into PE files, analyzes 32/64-bit status, exposes Import Directory for APIs. DIE: analyzes entropy to detect packers (e.g., UPX), extracts strings. HxD: hex editor, verifies Magic Numbers (4D 5A for MZ/PE).'}},
 {q:{ar:'متى تختار IDA Pro ومتى dnSpy؟ وما ميزة F5؟', en:'When do you choose IDA Pro vs dnSpy? What is F5?'}, a:{ar:'IDA Pro: للأكواد الأصلية (native) — رسوم تدفق تحكم شاملة + F5 لتفكيك تقريبي إلى Pseudocode يشبه C + سكربتات IDAPython. dnSpy: لتطبيقات .NET — يعيد بناء C# بدقة عالية مع تصحيح وتلاعب مباشر.', en:'IDA Pro: for native code — comprehensive control-flow graphs + F5 pseudo-C decompilation + IDAPython scripting. dnSpy: for .NET apps — highly accurate C# reconstruction with direct debugging/manipulation.'}},
 {q:{ar:'اشرح خطوات تجاوز فحص الترخيص في المصحح الديناميكي.', en:'Explain the steps to bypass a license check in a debugger.'}, a:{ar:'1) ضع Breakpoint (F2) عند فحص الترخيص. 2) نفّذ خطوة بخطوة (F8/F7) وراقب السجلات والذاكرة. 3) عدّل ZF من 0 إلى 1 في لوحة السجلات، فيأخذ JNZ المسار المعاكس ويتجاوز الحاجز → ACCESS GRANTED بدل LICENSE FAILED.', en:'1) Set a breakpoint (F2) at the license check. 2) Step through (F8/F7) watching registers and memory. 3) Flip ZF from 0 to 1 in the register panel, forcing JNZ to take the opposite path → ACCESS GRANTED instead of LICENSE FAILED.'}},
 {q:{ar:'ما وظيفة الأوامر: file، strings، hexdump، strace، ltrace؟', en:'What do file, strings, hexdump, strace, ltrace do?'}, a:{ar:'file: يحدد نوع الملف عبر Magic Numbers. strings: يستخرج النصوص ASCII/Unicode غير المشفرة. hexdump -C / xxd: يعرض الخام في شبكة هكس. strace: يتتبع System Calls وقت التشغيل (شبكة وملفات). ltrace: يتتبع Library Calls ديناميكياً.', en:'file: file type via magic numbers. strings: readable ASCII/Unicode text. hexdump -C/xxd: raw hex grid. strace: runtime system calls (network/files). ltrace: dynamic library calls.'}},
 {q:{ar:'قارن Ghidra وRadare2 وGDB.', en:'Compare Ghidra, Radare2, and GDB.'}, a:{ar:'Ghidra: مفتوح المصدر من NSA، GUI، تفكيك استاتيكي شامل وDecompiler قوي وسكربتات. Radare2: أداة طرفية سريعة تعمل بالأوامر بدون GUI. GDB: مصحح لينكس القياسي (أوامر disas, br, r).', en:'Ghidra: NSA open-source, GUI, comprehensive static disassembly, strong decompiler, scripting. Radare2: fast command-driven terminal tool, no GUI. GDB: standard Linux debugger (disas, br, r).'}},
 {q:{ar:'ما وصايا المهندس العكسي الثلاث؟', en:'What are the three mandates of the reverse engineer?'}, a:{ar:'1) أتقن المعمارية (APIs + Processes + Registers) — لا تعكس ما لا تفهمه. 2) تلاعب بالتدفق (التحكم في التنفيذ عبر الذاكرة والأعلام). 3) أمسك الأداة الصحيحة (تنقل بين GUI وDecompilers وCLI).', en:'1) Master the architecture (APIs, processes, registers). 2) Manipulate the flow (control execution via memory and flags). 3) Wield the right tool (pivot between GUIs, decompilers, CLI).'}},
 {q:{ar:'ما هو الريجستري في ويندوز؟ وما الرؤية الجوهرية للمهندس العكسي؟', en:'What is the Windows Registry, and what is the key insight for reverse engineers?'}, a:{ar:'الريجستري: قاعدة بيانات "الجهاز العصبي المركزي" تحمل الإعدادات الأساسية وبيانات الأمان وإعدادات المستخدم. الرؤية: تتبع استدعاءات API لاستنتاج سلوك التطبيق دون الحاجة للشيفرة المصدرية.', en:'Registry: the "central nervous system" database holding core settings, security data, and user configurations. Insight: track API calls to deduce behavior without needing source code.'}},
],
});
