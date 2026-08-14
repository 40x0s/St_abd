/* ============================================================
   MODULE 2 — Descent into Ring 0
   The Anatomy and Security of Windows System Calls (15 slides)
   ============================================================ */
window.MODULES = window.MODULES || [];

window.MODULES.push({
id: 'ring0',
icon: '🕳️',
color: 'purple',
title: {ar:'النزول إلى Ring 0 — تشريح وأمن استدعاءات نظام ويندوز', en:'Descent into Ring 0 — The Anatomy and Security of Windows System Calls'},
tagline: {ar:'رحلة استدعاء النظام من Ring 3 (وضع المستخدم) إلى Ring 0 (النواة) والعودة: SSN، syscall، SSDT، Nt vs Zw، وسباق التهرب ضد الكشف.',
         en:'The journey of a system call from Ring 3 (user mode) down to Ring 0 (kernel) and back: SSN, syscall, SSDT, Nt vs Zw, and the evasion-vs-detection race.'},
instructor: {ar:'م. عبدالكريم الباشيري', en:'Eng. Abdulkareem AlBashiri'},

lessons: [

/* ---------- Slide 1 ---------- */
{
id:'ring-1',
title:{ar:'الافتتاحية: النزول من السطح إلى العمق', en:'Descent into Ring 0 — Title'},
blocks:[
 {type:'p',
  ar:'هذه المحاضرة تغطي <b>تشريح وأمن استدعاءات النظام في ويندوز (System Calls)</b>: كيف ينتقل التنفيذ من السطح (Ring 3 / وضع المستخدم) إلى الأعماق (Ring 0 / وضع النواة) ثم يعود.',
  en:'This lecture covers the anatomy and security of Windows system calls: how execution descends from the surface (Ring 3 / user mode) to the depths (Ring 0 / kernel mode) and back.'},
 {type:'note', kind:'confusing',
  ar:'تذكير بسيط: "Ring" = مستوى امتياز (Privilege Level) يفرضه المعالج. الرقم الأصغر = امتياز أعلى. Ring 0 = النواة (تتحكم بكل شيء)، Ring 3 = تطبيقاتك (مقيدة). "النزول" هنا مجازي للانتقال إلى الطبقة الأعمق.',
  en:'Quick reminder: a "Ring" is a CPU-enforced privilege level. Lower number = more privilege. Ring 0 = kernel (controls everything), Ring 3 = your applications (restricted). The "descent" is the transition into the deeper layer.'},
]
},

/* ---------- Slide 2 ---------- */
{
id:'ring-2',
title:{ar:'المستويان: Ring 3 مقابل Ring 0', en:'Ring 3 (User Mode) vs Ring 0 (Kernel Mode)'},
blocks:[
 {type:'cols', cols:[
   {cls:'vs-blue', title:{ar:'🏠 RING 3: وضع المستخدم', en:'RING 3: USER MODE'}, items:[
     {ar:'مساحات عناوين افتراضية <b>خاصة ومعزولة</b> لكل تطبيق (Private, isolated virtual address spaces).', en:'Private, isolated virtual address spaces.'},
     {ar:'انهيار أي تطبيق <b>محصور</b> فيه ولا يؤثر على البقية (Application crashes are contained).', en:'Application crashes are contained.'},
     {ar:'<b>لا وصول مباشر للعتاد</b> (No direct hardware access).', en:'No direct hardware access.'},
   ]},
   {cls:'vs-red', title:{ar:'👑 RING 0: وضع النواة', en:'RING 0: KERNEL MODE'}, items:[
     {ar:'مساحة عناوين افتراضية <b>واحدة مشتركة</b> لكل التعريفات (Drivers) والنظام (One shared virtual address space for all drivers and the OS).', en:'One shared virtual address space for all drivers and the OS.'},
     {ar:'وصول <b>غير مقيد</b> للعتاد (Unrestricted hardware access).', en:'Unrestricted hardware access.'},
     {ar:'أي انهيار هنا <b>يسقط النظام كله</b> (A crash here brings down the entire system).', en:'A crash here brings down the entire system.'},
   ]},
 ]},
 {type:'note', kind:'important',
  ar:'🔥 وبينهما <b>The System Call Interface</b> (واجهة استدعاء النظام) — البوابة الوحيدة التي يعبر منها Ring 3 إلى Ring 0. احفظ الصفات: Ring3 = معزول/محتوى/بدون عتاد، Ring0 = مشترك/غير مقيد/الانهيار قاتل.',
  en:'Between them lies the System Call Interface — the only gateway from Ring 3 into Ring 0. Memorize: Ring 3 = isolated/contained/no hardware; Ring 0 = shared/unrestricted/fatal crash.'},
]
},

/* ---------- Slide 3 ---------- */
{
id:'ring-3',
title:{ar:'بصلة الـ API: التجريد بالتصميم', en:'The API Onion: Abstraction by Design'},
blocks:[
 {type:'p', ar:'استدعاء ReadFile يمر بثلاث طبقات مثل البصلة — كل طبقة تخفي تعقيد التي تحتها:', en:'A call like ReadFile passes through three onion layers — each hides the complexity below:'},
 {type:'flow', steps:[
   {t:{ar:'1) التطبيق يستدعي ReadFile', en:'Application calls ReadFile'}, d:{ar:'البرنامج يطلب قراءة ملف بأمر بسيط وموثق.', en:'The program asks to read a file with a simple, documented call.'}},
   {t:{ar:'2) Win32 API — طبقة التجريد الموثقة والمستقرة', en:'Win32 API'}, d:{ar:'موجودة في <span class="term">kernel32.dll</span> / <span class="term">kernelbase.dll</span>. الطبقة <b>الموثقة، المستقرة، المتوافقة مع الإصدارات السابقة</b> (documented, stable, backward-compatible) للمطورين.', en:'In kernel32.dll / kernelbase.dll. The documented, stable, backward-compatible abstraction layer for developers.'}},
   {t:{ar:'3) Native API — البوابة الحقيقية غير الموثقة', en:'Native API'}, d:{ar:'في <span class="term">ntdll.dll</span>. تصل إلى <span class="term">ntdll!NtReadFile</span>. البوابة <b>الحقيقية غير الموثقة</b> إلى النواة، وتحتوي على بذرات الاستدعاء <span class="term">Nt</span> و <span class="term">Zw</span> (system call stubs).', en:'In ntdll.dll. Reaches ntdll!NtReadFile. The true, undocumented gateway to the kernel. Contains Nt and Zw system call stubs.'}},
   {t:{ar:'4) النواة — التنفيذ في Ring 0', en:'The Kernel'}, d:{ar:'في <span class="term">ntoskrnl.exe</span>. يسقط إلى <span class="term">nt!NtReadFile</span> — <b>التنفيذ الفعلي</b> للخدمة المطلوبة في Ring 0.', en:'In ntoskrnl.exe. Drops to nt!NtReadFile — the actual implementation of the requested service in Ring 0.'}},
 ]},
 {type:'note', kind:'important',
  ar:'🔥 احفظ الطبقات الأربع بترتيبها ومكتباتها: <b>App → kernel32.dll/kernelbase.dll (Win32) → ntdll.dll (Native, Nt/Zw stubs) → ntoskrnl.exe (Kernel)</b>. سؤال متكرر: "أين الـ stubs غير الموثقة؟" الجواب: ntdll.dll.',
  en:'Memorize the 4 layers and their DLLs: App → kernel32.dll/kernelbase.dll (Win32) → ntdll.dll (Native, Nt/Zw stubs) → ntoskrnl.exe (Kernel). Recurring question: "where are the undocumented stubs?" → ntdll.dll.'},
]
},

/* ---------- Slide 4 ---------- */
{
id:'ring-4',
title:{ar:'جدول التشخيص: تحويل Win32 إلى Native', en:'Diagnostic Table: The Win32 to Native Mapping'},
blocks:[
 {type:'table', head:{ar:['دالة Win32','مكافئها Native API','ملاحظات الترجمة'], en:['Win32 Function','Native API Equivalent','Translation Notes']}, rows:[
   [{ar:'<span class="term">CreateFile</span>','en':'CreateFile'},{ar:'<span class="term">NtCreateFile</span>','en':'NtCreateFile'},{ar:'تتطلب ترجمة كاملة للمعاملات من صيغ مسارات Win32 إلى صيغ مسارات NT (Requires full parameter translation from Win32 to NT path formats).', en:'Requires full parameter translation from Win32 to NT path formats.'}],
   [{ar:'<span class="term">CloseHandle</span>','en':'CloseHandle'},{ar:'<span class="term">NtClose</span>','en':'NtClose'},{ar:'غلاف مباشر 1:1 (Direct 1:1 wrapper).', en:'Direct 1:1 wrapper.'}],
   [{ar:'<span class="term">CreateProcess</span>','en':'CreateProcess'},{ar:'<span class="term">NtCreateUserProcess</span>','en':'NtCreateUserProcess'},{ar:'غلاف شديد التعقيد؛ يدير إنشاء <b>العملية والخيط الأول معاً</b> (manages both process and initial thread creation).', en:'Highly complex wrapper; manages both process and initial thread creation.'}],
   [{ar:'<span class="term">VirtualAlloc</span>','en':'VirtualAlloc'},{ar:'<span class="term">NtAllocateVirtualMemory</span>','en':'NtAllocateVirtualMemory'},{ar:'يترجم الأحجام إلى حدود الصفحات (Translates sizes to page boundaries).', en:'Translates sizes to page boundaries.'}],
   [{ar:'<span class="term">RegOpenKeyEx</span>','en':'RegOpenKeyEx'},{ar:'<span class="term">NtOpenKey</span>','en':'NtOpenKey'},{ar:'واجهات الريجستري تتجاوز الملفات القياسية وتتحول مباشرة إلى استدعاءات Native (Registry APIs bypass standard files, mapping directly to Native calls).', en:'Registry APIs bypass standard files, mapping directly to Native calls.'}],
 ]},
 {type:'note', kind:'tip',
  ar:'خدعة حفظ: الزوج الوحيد "البسيط" هو CloseHandle→NtClose (1:1). كل الباقي معقد — والأعقد CreateProcess (عملية + خيط).',
  en:'Memory trick: the only "simple" pair is CloseHandle→NtClose (1:1). Everything else is complex — most complex is CreateProcess (process + thread).'},
]
},

/* ---------- Slide 5 ---------- */
{
id:'ring-5',
title:{ar:'تباين معماري: ويندوز مقابل POSIX/لينكس', en:'Architectural Contrast: Windows vs. POSIX/Linux'},
blocks:[
 {type:'table', head:{ar:['الجانب','ويندوز','POSIX/LINUX'], en:['Aspect','Windows','POSIX/Linux']}, rows:[
   [{ar:'التوثيق', en:'Documentation'},{ar:'Native API <b>غير موثق</b> (مخفي خلف Win32).', en:'Undocumented Native API (hidden behind Win32).'},{ar:'واجهة قياسية <b>موثقة بالكامل</b> (Fully documented standard interface).', en:'Fully documented standard interface.'}],
   [{ar:'الاستقرار', en:'Stability'},{ar:'أرقام استدعاءات النظام <b>تتغير</b> عبر إصدارات ويندوز (System Call Numbers change across OS versions).', en:'System Call Numbers change across OS versions.'},{ar:'أرقام الاستدعاءات <b>ثابتة بدقة</b> لكل معمارية (strictly stable per architecture).', en:'System Call Numbers are strictly stable per architecture.'}],
   [{ar:'نموذج الكائنات', en:'Object Model'},{ar:'مبني على <b>Handles</b> (بيانات وصفية غنية + Security Descriptors).', en:'Handle-based (rich metadata, security descriptors).'},{ar:'أعداد صحيحة <b>File Descriptors</b> (integers).', en:'File Descriptor integers.'}],
   [{ar:'الإبلاغ عن الأخطاء', en:'Error Reporting'},{ar:'أكواد <span class="term">NTSTATUS</span> بطول 32-بت.', en:'32-bit NTSTATUS codes.'},{ar:'قيم صحيحة <span class="term">errno</span> (errno integer values).', en:'errno integer values.'}],
   [{ar:'الفلسفة', en:'Philosophy'},{ar:'حرية تحسين مكونات النواة الداخلية دون كسر تطبيقات المستخدم (Optimize kernel internals freely without breaking user applications).', en:'Optimize kernel internals freely without breaking user applications.'},{ar:'توفير واجهة مستقرة ومباشرة لتطبيقات المستخدم (Provide a stable, direct interface for user applications).', en:'Provide a stable, direct interface for user applications.'}],
 ]},
 {type:'note', kind:'important',
  ar:'🔥 هذه المقارنة مرشحة قوية لأسئلة الجدول: تذكر <b>وثائق/أرقام متغيرة (Windows) مقابل موثقة/ثابتة (Linux)</b>، <b>Handles مقابل File Descriptors</b>، <b>NTSTATUS مقابل errno</b>.',
  en:'Strong table-question candidate: remember undocumented/changing numbers (Windows) vs documented/stable (Linux); Handles vs File Descriptors; NTSTATUS vs errno.'},
]
},

/* ---------- Slide 6 ---------- */
{
id:'ring-6',
title:{ar:'منصة الانطلاق: داخل ntdll.dll', en:'The Staging Ground: Inside ntdll.dll'},
blocks:[
 {type:'p', ar:'الشيفرة الدقيقة لعبور الحدود (x64) داخل ntdll.dll، بأربع خطوات:', en:'The exact crossing code (x64) inside ntdll.dll, in four steps:'},
 {type:'code', title:'Stub التنقل في x64', text:
`mov r10, rcx                 ; (1) save first arg
    ; x64 syscall destroys RCX (which held the return address)
mov eax, 46h                 ; (2) SSN -> EAX
test byte ptr [shared_user_data], 1
jne UseInt2E                 ; fallback path check
syscall                      ; (3) hardware trigger: leave user mode
ret                          ; (4) return`,
  ar:'الشرح بالترتيب: (1) <b>mov r10,rcx</b> — تعليمة syscall في x64 <b>تدمر RCX</b> (كان يحفظ عنوان الإرجاع)، لذلك يُنقل المعامل الأول مؤقتاً إلى R10. (2) <b>mov eax,46h</b> — تحميل رقم خدمة النظام <b>SSN (System Service Number)</b> في EAX، وهو بمثابة "رمز التوجيه" للنواة. (3) <b>syscall</b> — الزناد العتادي، التنفيذ يغادر وضع المستخدم هنا. (4) <b>ret</b> — العودة بعد انتهاء الاستدعاء.'},
 {type:'note', kind:'important',
  ar:'🔥 ملاحظة الشريحة الذهبية: <b>المعاملات 2-4 تسكن في RDX وR8 وR9، والباقي يبقى على الستاك</b>. واحفظ: SSN يُحمَّل في <b>EAX</b>، والمعامل الأول في <b>R10</b> (لأن RCX يُدمر).',
  en:'Golden note: Arguments 2-4 reside in RDX, R8, R9; the rest remain on the stack. Memorize: SSN goes into EAX; first argument goes into R10 (because RCX is destroyed).'},
 {type:'note', kind:'confusing',
  ar:'ليه RCX تحديداً يُدمر؟ تعليمة syscall العتادية تستخدم RCX تلقائياً لحفظ عنوان الإرجاع (RIP) — نفس وظيفة CALL لكن على مستوى العتاد. لهذا الكود "يزيح" القيمة الأصلية إلى R10 قبل الضغط على الزناد.',
  en:'Why RCX specifically? The hardware syscall instruction automatically uses RCX to save the return address (RIP) — like CALL but at hardware level. That is why the code moves the original value to R10 before pulling the trigger.'},
]
},

/* ---------- Slide 7 ---------- */
{
id:'ring-7',
title:{ar:'رمال أرقام SSN المتحركة', en:'The Shifting Sands of SSNs'},
blocks:[
 {type:'table', head:{ar:['إصدار ويندوز','رقم الخدمة SSN'], en:['Windows Version','SSN']}, rows:[
   [{ar:'Windows XP', en:'Windows XP'},{ar:'<span class="term">0x0025</span>', en:'0x0025'}],
   [{ar:'Windows 7', en:'Windows 7'},{ar:'<span class="term">0x0042</span>', en:'0x0042'}],
   [{ar:'Windows 8', en:'Windows 8'},{ar:'<span class="term">0x0053</span>', en:'0x0053'}],
   [{ar:'Windows 10/11', en:'Windows 10/11'},{ar:'<span class="term">0x0055</span>', en:'0x0055'}],
 ]},
 {type:'note', kind:'important',
  ar:'🔥 لأن الأرقام تتغير، فإن <b>الاستدعاءات المباشرة (Direct Syscalls) من كود المستخدم تنكسر مع تحديثات ويندوز</b>. لذلك أدوات الأمان والبرمجيات الخبيثة (مثل <span class="term">Hell\'s Gate</span>) يجب أن <b>تحل هذه الأرقام ديناميكياً وقت التشغيل عبر تحليل ntdll في الذاكرة</b>. احفظ الأرقام الأربعة بالترتيب: 25 ← 42 ← 53 ← 55.',
  en:'Because the numbers shift, direct syscalls from user code will break across Windows updates. Security tooling and malware (e.g., Hell\'s Gate) must dynamically resolve these numbers at runtime by parsing ntdll in memory. Memorize the sequence: 25 → 42 → 53 → 55.'},
 {type:'note', kind:'confusing',
  ar:'الفكرة ببساطة: SSN مثل "رقم الباب" في مبنى يعاد ترقيم أبوابه كل تحديث. الحل الذكي (Hell\'s Gate): بدل حفظ الرقم، اقرأ ntdll في الذاكرة واستخرج الرقم الحالي لحظياً.',
  en:'Simply: an SSN is like a door number in a building whose doors get renumbered every update. The smart fix (Hell\'s Gate): instead of hardcoding the number, parse ntdll in memory and extract the current number live.'},
]
},

/* ---------- Slide 8 ---------- */
{
id:'ring-8',
title:{ar:'العرض المفجر: تنفيذ syscall', en:'The Exploded View: syscall Execution'},
blocks:[
 {type:'h', ar:'ماذا يحدث عتادياً في نفس اللحظة؟', en:'What happens in hardware at that exact moment?'},
 {type:'flow', steps:[
   {t:{ar:'القناع MASKING', en:'MASKING'}, d:{ar:'المعالج يقرأ <span class="term">IA32_FMASK</span> لمسح بتات محددة من <span class="term">RFLAGS</span>، مما يعطل المقاطعات (Interrupts) وعلم الفخ (Trap Flag).', en:'CPU reads IA32_FMASK to clear specific bits in RFLAGS, disabling interrupts and the trap flag.'}},
   {t:{ar:'حفظ الحالة STATE SAVE', en:'STATE SAVE'}, d:{ar:'<span class="term">RCX</span> يلتقط فوراً <span class="term">RIP</span> (عنوان الإرجاع)، و<span class="term">R11</span> يلتقط <span class="term">RFLAGS</span>.', en:'RCX instantly captures RIP (return address). R11 captures RFLAGS.'}},
   {t:{ar:'القفزة THE JUMP', en:'THE JUMP'}, d:{ar:'<span class="term">IA32_STAR</span> يزود مقاطع النواة (kernel segments). و<span class="term">IA32_LSTAR</span> يحقن نقطة دخول النواة <span class="term">nt!KiSystemCall64</span> مباشرة في مؤشر التعليمات (Instruction Pointer).', en:'IA32_STAR supplies kernel segments. IA32_LSTAR injects the kernel entry point nt!KiSystemCall64 directly into the Instruction Pointer.'}},
 ]},
 {type:'quote',
  ar:'الامتياز رُفع. المقاطعات مقنّعة. أهلاً بك في Ring 0.',
  en:'Privilege elevated. Interrupts masked. Welcome to Ring 0.'},
 {type:'note', kind:'important',
  ar:'🔥 احفظ السجلات الثلاثة: <b>IA32_FMASK</b> (قناع المقاطعات)، <b>IA32_LSTAR</b> (نقطة دخول النواة KiSystemCall64)، <b>IA32_STAR</b> (مقاطع النواة). RCX=RIP وR11=RFLAGS.',
  en:'Memorize the three MSRs: IA32_FMASK (interrupt masking), IA32_LSTAR (kernel entry KiSystemCall64), IA32_STAR (kernel segments). RCX=RIP and R11=RFLAGS.'},
]
},

/* ---------- Slide 9 ---------- */
{
id:'ring-9',
title:{ar:'الهبوط في الأعماق: KiSystemCall64', en:'Landing in the Depths: KiSystemCall64'},
blocks:[
 {type:'flow', steps:[
   {t:{ar:'1) تبديل الستاك (Stack Switch)', en:'Stack Switch'}, d:{ar:'الخيط <b>ينفصل عن ستاك المستخدم غير الموثوق</b> (untrusted User Stack) ويلتحق <b>بستاك نواة آمن</b> (secure Kernel Stack).', en:'The thread disconnects from the untrusted User Stack and attaches to a secure Kernel Stack.'}},
   {t:{ar:'2) بناء إطار الفخ (Trap Frame)', en:'Trap Frame Construction'}, d:{ar:'<span class="term">KTRAP_FRAME</span> يلتقط حالة سجلات المستدعي بالكامل (the caller\'s entire register state). هذا مطلوب ليتمكن الخيط من <b>الاستئناف الكامل المطابق</b> عند العودة.', en:'KTRAP_FRAME captures the caller\'s entire register state — required so the thread can be perfectly resumed upon return.'}},
   {t:{ar:'3) سياق التنفيذ (Execution Context)', en:'Execution Context'}, d:{ar:'الآن المعالج ينفذ <b>كود نواة موثوقاً على ستاك موثوق</b> بأمان، مستعداً لفك ترميز رقم الخدمة المطلوبة.', en:'The CPU is now securely running trusted kernel code on a trusted stack, ready to decode the requested system call.'}},
 ]},
 {type:'note', kind:'confusing',
  ar:'تخيلها كبوابة أمنية: قبل دخول المنطقة الملكية، تبدل ملابسك (ستاك آمن بدل ستاك المستخدم)، تُصوَّر كل متعلقاتك (KTRAP_FRAME يصور السجلات)، حتى إذا حدث أي شيء تعود بك نفس الحالة تماماً.',
  en:'Think of it as a security checkpoint: before entering the royal zone you change clothes (kernel stack instead of user stack) and all your belongings are photographed (KTRAP_FRAME snapshots registers), so you can return in the exact same state.'},
]
},

/* ---------- Slide 10 ---------- */
{
id:'ring-10',
title:{ar:'مناورة swapgs', en:'The swapgs Maneuver'},
blocks:[
 {type:'code', title:'مثال حقيقي للتبديل', text:
`mov gs:10, rsp       ; save user stack (in TEB)
mov rsp, gs:1A8h     ; load kernel stack (from PRCB)`,
  ar:'سطران فقط يلخصان القصة: حفظ مؤشر ستاك المستخدم، ثم تحميل ستاك النواة.'},
 {type:'cols', cols:[
   {cls:'vs-blue', title:{ar:'وضع المستخدم: TEB', en:'User Mode: Thread Environment Block (TEB)'}, items:[
     {ar:'كتلة بيئة الخيط — تحفظ حالة الخيط في وضع المستخدم.', en:'Thread Environment Block — holds the thread\'s user-mode state.'},
   ]},
   {cls:'vs-red', title:{ar:'وضع النواة: PCR', en:'Kernel Mode: Processor Control Region (PCR)'}, items:[
     {ar:'منطقة تحكم المعالج — تُقرأ عبر <span class="term">IA32_KERNEL_GS_BASE</span> عبر سجل القطاع <span class="term">GS</span>.', en:'Processor Control Region — accessed via IA32_KERNEL_GS_BASE through the GS segment register.'},
   ]},
 ]},
 {type:'note', kind:'important',
  ar:'🔥 <b>swapgs</b> ترمي المفتاح فعلياً (physically throws the switch) وتعيد ربط سجل <b>GS</b> فوراً: في المستخدم يشير إلى TEB، وفي النواة يشير إلى PCR. سؤال متكرر: "كيف تصل النواة لبياناتها؟" → عبر swapgs + IA32_KERNEL_GS_BASE.',
  en:'swapgs physically throws the switch, instantly remapping the GS register: in user mode GS→TEB, in kernel mode GS→PCR. Recurring question: "how does the kernel reach its data?" → swapgs + IA32_KERNEL_GS_BASE.'},
]
},

/* ---------- Slide 11 ---------- */
{
id:'ring-11',
title:{ar:'SSDT: لوحة مفاتيح النواة', en:'SSDT: The Kernel Switchboard'},
blocks:[
 {type:'p', ar:'بعد الوصول للنواة، كيف تعرف ماذا تريد؟ رقم الخدمة SSN (القادم من EAX) يوجهها عبر الـ SSDT:', en:'Once in the kernel, how does it know what you want? The SSN (from EAX) routes through the SSDT:'},
 {type:'flow', steps:[
   {t:{ar:'فحص البت الأعلى (High Bit Check)', en:'High Bit Check'}, d:{ar:'النواة تفحص البت الأعلى من رقم الخدمة System Service Number (SSN from EAX).', en:'The kernel checks the high bit of the System Service Number (SSN from EAX).'}},
   {t:{ar:'High Bit = 0 → KiServiceTable', en:'High Bit = 0'}, d:{ar:'جدول خدمات <b>النظام الأساسي</b> — Core OS داخل <span class="term">ntoskrnl.exe</span>.', en:'The Core OS service table — KiServiceTable inside ntoskrnl.exe.'}},
   {t:{ar:'High Bit = 1 → W32pServiceTable', en:'High Bit = 1'}, d:{ar:'جدول خدمات <b>الواجهة الرسومية GUI</b> داخل <span class="term">win32k.sys</span>.', en:'The GUI service table — W32pServiceTable inside win32k.sys.'}},
 ]},
 {type:'note', kind:'important',
  ar:'🔥 الجداول تخزن <b>Offsets مشفرة بطول 32-بت</b> بدل العناوين الكاملة: توفير مساحة + إجراء تحصين (hardening). والجدول <b>محمي بصرامة بواسطة Kernel Patch Protection (PatchGuard)</b> — أي محاولة تعديل = شاشة زرقاء/حماية.',
  en:'The tables store 32-bit encoded offsets rather than full addresses: saving space and acting as a hardening measure. The table is strictly protected by Kernel Patch Protection (PatchGuard).'},
 {type:'note', kind:'confusing',
  ar:'سبب الحماية: لو استطاع المهاجم تعديل الجدول، لأعاد توجيه أي استدعاء نظام إلى كوده الخبيث في النواة (تقنية اسمها SSDT Hooking). لهذا PatchGuard يراقب الجدول باستمرار.',
  en:'Why the protection: if an attacker could modify the table, they could redirect any system call to their malicious kernel code (SSDT hooking). That is why PatchGuard constantly watches the table.'},
]
},

/* ---------- Slide 12 ---------- */
{
id:'ring-12',
title:{ar:'فحص الوضع السابق: Nt مقابل Zw', en:'The Previous Mode Check (Nt vs Zw)'},
blocks:[
 {type:'cols', cols:[
   {cls:'vs-blue', title:{ar:'🚶 مسار Nt', en:'The Nt Path'}, items:[
     {ar:'<b>الأصل:</b> قادم من وضع المستخدم (Arriving from User Mode).', en:'Origin: Arriving from User Mode.'},
     {ar:'<b>علم الوضع السابق:</b> UserMode.', en:'Previous Mode Flag: UserMode.'},
     {ar:'<b>الإجراء:</b> نقطة التفتيش <b>نشطة ACTIVE</b> — النواة تفرض بصرامة <span class="term">ProbeForRead</span> و <span class="term">ProbeForWrite</span> لضمان أن المؤشرات آمنة.', en:'Action: Checkpoint ACTIVE. The kernel strictly enforces ProbeForRead and ProbeForWrite to ensure pointers are safe.'},
   ]},
   {cls:'vs-red', title:{ar:'👑 مسار Zw', en:'The Zw Path'}, items:[
     {ar:'<b>الأصل:</b> النواة تستدعي نفسها (The Kernel calling itself).', en:'Origin: The Kernel calling itself.'},
     {ar:'<b>علم الوضع السابق:</b> KernelMode.', en:'Previous Mode Flag: KernelMode.'},
     {ar:'<b>الإجراء:</b> نقطة التفتيش <b>مُتجاوزة BYPASSED</b> — المستدعي موثوق ضمنياً، فيتخطى فحوصات التحقق المكلفة (skipping expensive probing checks).', en:'Action: Checkpoint BYPASSED. Caller is implicitly trusted, skipping expensive probing checks.'},
   ]},
 ]},
 {type:'note', kind:'warn',
  ar:'⚠️ <b>تحذير:</b> الخلط بين Nt وZw داخل تعريف (Driver) مخصص هو <b>مصدر كلاسيكي لثغرات تصعيد الامتيازات (Privilege Escalation)</b>. لأنه إذا مررت مؤشراً من وضع المستخدم عبر مسار يعتقد أنك في وضع النواة، تتجاوز فحوصات الأمان!',
  en:'Warning: confusing Nt and Zw inside a custom driver is a classic source of privilege escalation vulnerabilities — a user-mode pointer passed through a path that assumes kernel mode skips the safety checks!'},
 {type:'note', kind:'confusing',
  ar:'ببساطة: <b>Nt</b> = "أنا زائر خارجي، فتّشوا حقائبي" (فحص كامل). <b>Zw</b> = "أنا من أفراد الداخل" (عبور سريع بلا تفتيش). المشكلة تبدأ عندما يكذب شخص خارجي ويستخدم باب الداخل.',
  en:'Simply: Nt = "I\'m an outside visitor, search my bags" (full check). Zw = "I\'m from the inside" (fast pass, no check). Trouble starts when an outsider lies and uses the inside door.'},
]
},

/* ---------- Slide 13 ---------- */
{
id:'ring-13',
title:{ar:'مصفوفة التوليف: التهرب مقابل الكشف', en:'Synthesis Matrix: Evasion vs. Detection'},
blocks:[
 {type:'table', head:{ar:['التقنية','المهاجم','المدافع'], en:['Technique','Attacker','Defender']}, rows:[
   [{ar:'<b>استدعاء API قياسي</b>', en:'Standard API Call'},{ar:'<b>خطر كشف عالٍ</b> (High risk of detection).', en:'High risk of detection.'},{ar:'يضع <b>Hooks في ntdll بوضع المستخدم</b> فيلتقط كل شيء (Hooks placed in user-mode ntdll catch everything).', en:'Hooks placed in user-mode ntdll catch everything.'}],
   [{ar:'<b>استدعاءات مباشرة</b>', en:'Direct Syscalls'},{ar:'يجمع تعليمة syscall مخصصة <b>متجاوزاً Hooks أرض المستخدم</b> (bypassing user-land hooks).', en:'Assembles custom syscall instruction, bypassing user-land hooks.'},{ar:'يكشف <b>التنفيذ الشاذ القادم من خارج مساحة ذاكرة ntdll.dll</b> (anomalous execution originating outside ntdll.dll memory space).', en:'Detects anomalous execution originating outside ntdll.dll memory space.'}],
   [{ar:'<b>استدعاءات غير مباشرة</b>', en:'Indirect Syscalls'},{ar:'يحضّر SSN ثم <b>يقفز داخل ntdll</b> لتنفيذ التعليمة العتادية — <b>يزيف تدفق تحكم شرعياً</b> (Spoofs legitimate control flow).', en:'Prepares SSN, then jumps into ntdll to execute the hardware instruction. Spoofs legitimate control flow.'},{ar:'<b>أصعب كشفاً في أرض المستخدم</b>؛ وPatchGuard يمنع ربط (Hooking) الـ SSDT.', en:'Harder to detect in user-land; PatchGuard prevents SSDT hooking.'}],
 ]},
 {type:'quote',
  ar:'السد الأخير: Kernel Callbacks — أنظمة ETW Threat Intelligence وKernel Callbacks تراقب العملية بعد عبورها الحدود. المدافع يفوز.',
  en:'The Ultimate Backstop (Kernel Callbacks): ETW Threat Intelligence and Kernel Callbacks monitor the process after it crosses the boundary. Defender Wins.'},
 {type:'note', kind:'important',
  ar:'🔥 احفظ ترتيب سباق التسلح: Standard API (أسهل كشف) → Direct Syscalls (يتجاوز hooks لكن يُكشف من خارج ntdll) → Indirect Syscalls (يختبئ داخل ntdll) → والرد النهائي: Kernel Callbacks + PatchGuard. سؤال متكرر: "ما الذي يمنع Hooking الـ SSDT؟" → PatchGuard.',
  en:'Memorize the arms race: Standard API (easiest to detect) → Direct Syscalls (bypasses hooks but detected outside ntdll) → Indirect Syscalls (hides inside ntdll) → final answer: Kernel Callbacks + PatchGuard. Recurring: "what prevents SSDT hooking?" → PatchGuard.'},
]
},

/* ---------- Slide 14 ---------- */
{
id:'ring-14',
title:{ar:'التجاوز الجانبي: Pico Providers (WSL 1)', en:'The Lateral Bypass: Pico Providers (WSL 1)'},
blocks:[
 {type:'cols', cols:[
   {cls:'vs-blue', title:{ar:'🪟 العملية القياسية', en:'Standard Process'}, items:[
     {ar:'تطبيق Win32 عادي.', en:'A normal Win32 app.'},
     {ar:'المسار: تطبيق Win32 ← <span class="term">ntdll.dll</span> ← <span class="term">SSDT</span> ← <span class="term">NT Kernel</span>.', en:'Path: Win32App → ntdll.dll → SSDT → NT Kernel.'},
   ]},
   {cls:'vs-gold', title:{ar:'🐧 عملية Pico (WSL1)', en:'Pico Process (WSL1)'}, items:[
     {ar:'ملف Linux ثنائي بصيغة <b>ELF</b> يعمل داخل "عملية مصغرة" (Minimal Process).', en:'An ELF Linux binary running as a minimal process.'},
     {ar:'المسار: ELF ← <b>Pico Provider</b> (تعريف مايكروسوفت) ← NT Kernel — عبر <b>جسر جانبي (Lateral Bridge)</b>.', en:'Path: ELF → Pico Provider (Microsoft Driver) → NT Kernel, via a lateral bridge.'},
     {ar:'الـ Provider <b>يترجم ويحاكي سلوك نواة لينكس فورياً، متجاوزاً بالكامل توجيه استدعاءات نظام NT القياسية</b> (entirely bypassing standard NT system call routing).', en:'The provider translates and emulates Linux kernel behavior on the fly, entirely bypassing standard NT system call routing.'},
   ]},
 ]},
 {type:'note', kind:'confusing',
  ar:'الفكرة: لينكس يطلب "خدمات" مختلفة عن ويندوز. بدل تعديل النواة، مايكروسوفت صنعت "مترجماً فورياً" (Pico Provider) يستقبل استدعاءات ELF ويحاكي سلوك نواة لينكس مباشرة — فتتجاوز العملية مسار الـ SSDT القياسي كلياً. لهذا "تجاوز جانبي".',
  en:'The idea: Linux requests different "services" than Windows. Instead of changing the kernel, Microsoft built a live translator (Pico Provider) that receives ELF calls and emulates Linux kernel behavior directly — completely bypassing standard SSDT routing. Hence "lateral bypass".'},
]
},

/* ---------- Slide 15 ---------- */
{
id:'ring-15',
title:{ar:'الصعود: sysret و NTSTATUS', en:'The Ascent: sysret and NTSTATUS'},
blocks:[
 {type:'flow', steps:[
   {t:{ar:'1) النتيجة (The Result)', en:'The Result'}, d:{ar:'حمولة <span class="term">NTSTATUS</span> (مثلاً <span class="term">0x00000000</span> = <span class="term">STATUS_SUCCESS</span>) تُوضع في سجل <span class="term">RAX</span>.', en:'An NTSTATUS payload (e.g., 0x00000000 for STATUS_SUCCESS) is placed into the RAX register.'}},
   {t:{ar:'2) استعادة السياق (Context Restoration)', en:'Context Restoration'}, d:{ar:'إطار الفخ (Trap Frame) يُفكك، مستعيداً حالة سجلات المستخدم <b>المطابقة تماماً</b> لما قبل النزول.', en:'The trap frame is unpacked, restoring the user\'s exact register state prior to the descent.'}},
   {t:{ar:'3) تعليمة sysretq', en:'The sysretq Instruction'}, d:{ar:'التعليمة العتادية تنفذ، <b>منزلة امتياز المعالج عائداً إلى Ring 3</b> (dropping the CPU privilege back to Ring 3).', en:'The hardware instruction executes, dropping the CPU privilege back to Ring 3.'}},
   {t:{ar:'4) ترجمة Win32', en:'The Win32 Translation'}, d:{ar:'واجهة Win32 العليا تستقبل NTSTATUS، <b>تحوله إلى Boolean TRUE/FALSE</b>، وتضبط <span class="term">GetLastError()</span> للمطور (NTSTATUS → BOOL, GetLastError() set).', en:'The high-level Win32 API receives the NTSTATUS, converts it to a boolean TRUE/FALSE, and sets GetLastError() for the developer.'}},
 ]},
 {type:'quote',
  ar:'الدورة اكتملت.',
  en:'The cycle is complete.'},
 {type:'note', kind:'important',
  ar:'🔥 احفظ الترتيب العكسي الكامل: RAX يحمل NTSTATUS (0x00000000 = STATUS_SUCCESS) ← استعادة السجلات ← sysretq تعيدنا إلى Ring 3 ← Win32 يحول النتيجة إلى TRUE/FALSE ويضبط GetLastError(). لاحظ التماثل: syscall (نزول) ↔ sysretq (صعود).',
  en:'Memorize the full return order: RAX holds NTSTATUS (0x00000000 = STATUS_SUCCESS) → registers restored → sysretq drops back to Ring 3 → Win32 converts to TRUE/FALSE and sets GetLastError(). Note the symmetry: syscall (descent) ↔ sysretq (ascent).'},
]
},

],
expected: [
 {q:{ar:'قارن بين Ring 3 وRing 0 من ثلاث نواحي.', en:'Compare Ring 3 and Ring 0 in three aspects.'}, a:{ar:'Ring 3: مساحات عناوين افتراضية خاصة ومعزولة، الانهيارات محصورة، لا وصول مباشر للعتاد. Ring 0: مساحة واحدة مشتركة لكل التعريفات والنظام، وصول غير مقيد للعتاد، أي انهيار يسقط النظام كله. بينهما System Call Interface.', en:'Ring 3: private isolated virtual address spaces, contained crashes, no direct hardware access. Ring 0: one shared address space, unrestricted hardware, a crash brings down the entire system. Between them: the System Call Interface.'}},
 {q:{ar:'ما طبقات "بصلة الـ API" الأربع بالترتيب مع المكتبات؟', en:'What are the four API-onion layers in order, with their DLLs?'}, a:{ar:'1) Application يستدعي ReadFile. 2) Win32 API (kernel32.dll/kernelbase.dll) — موثقة ومستقرة ومتوافقة. 3) Native API (ntdll.dll) — البوابة غير الموثقة، فيها Nt/Zw stubs، تصل ntdll!NtReadFile. 4) Kernel (ntoskrnl.exe) — يسقط إلى nt!NtReadFile وينفذ فعلياً في Ring 0.', en:'1) Application calls ReadFile. 2) Win32 API (kernel32.dll/kernelbase.dll) — documented, stable, backward-compatible. 3) Native API (ntdll.dll) — undocumented gateway with Nt/Zw stubs, reaches ntdll!NtReadFile. 4) Kernel (ntoskrnl.exe) — drops to nt!NtReadFile, actual Ring 0 implementation.'}},
 {q:{ar:'أكمل الجدول: CreateFile / CloseHandle / CreateProcess / VirtualAlloc / RegOpenKeyEx.', en:'Complete the mapping: CreateFile / CloseHandle / CreateProcess / VirtualAlloc / RegOpenKeyEx.'}, a:{ar:'CreateFile→NtCreateFile (ترجمة مسارات Win32 إلى NT)، CloseHandle→NtClose (غلاف 1:1 مباشر)، CreateProcess→NtCreateUserProcess (الأعقد: عملية + الخيط الأول)، VirtualAlloc→NtAllocateVirtualMemory (أحجام إلى حدود صفحات)، RegOpenKeyEx→NtOpenKey (الريجستري يتجاوز الملفات القياسية).', en:'CreateFile→NtCreateFile (path translation), CloseHandle→NtClose (1:1), CreateProcess→NtCreateUserProcess (process + initial thread), VirtualAlloc→NtAllocateVirtualMemory (sizes to page boundaries), RegOpenKeyEx→NtOpenKey (bypasses standard files).'}},
 {q:{ar:'قارن ويندوز مع POSIX/Linux من حيث التوثيق والاستقرار ونموذج الكائنات والأخطاء.', en:'Compare Windows vs POSIX/Linux on documentation, stability, object model, and errors.'}, a:{ar:'ويندوز: Native API غير موثق، أرقام الاستدعاءات تتغير بين الإصدارات، نموذج Handles (بيانات وصفية غنية + Security Descriptors)، أخطاء NTSTATUS 32-بت، والفلسفة حرية تحسين النواة. لينكس: واجهة موثقة بالكامل، أرقام ثابتة لكل معمارية، File Descriptor integers، errno، وفلسفة واجهة مستقرة مباشرة.', en:'Windows: undocumented Native API, shifting call numbers, Handle-based (rich metadata, security descriptors), 32-bit NTSTATUS, freedom to optimize kernel internals. Linux: fully documented, strictly stable numbers per architecture, File Descriptor integers, errno, stable direct interface philosophy.'}},
 {q:{ar:'اشرح خطوات عبور ntdll في x64 (شفرة الـ Stub).', en:'Explain the x64 ntdll stub steps.'}, a:{ar:'1) mov r10,rcx — لأن syscall في x64 تدمر RCX (الذي كان يحفظ عنوان الإرجاع)، فيُنقل المعامل الأول مؤقتاً إلى R10. 2) mov eax,46h — تحميل SSN في EAX (رمز التوجيه للنواة). 3) syscall — الزناد العتادي، التنفيذ يغادر وضع المستخدم. 4) ret — العودة. والمعاملات 2-4 في RDX وR8 وR9 والباقي على الستاك.', en:'1) mov r10,rcx — x64 syscall destroys RCX (held return address), so arg 1 moves to R10. 2) mov eax,46h — SSN loaded into EAX (the routing code for the kernel). 3) syscall — hardware trigger, execution leaves user mode. 4) ret — return. Args 2-4 live in RDX, R8, R9; the rest on the stack.'}},
 {q:{ar:'لماذا تنكسر الـ Direct Syscalls عبر التحديثات؟ وما الحل؟', en:'Why do direct syscalls break across updates, and what is the fix?'}, a:{ar:'لأن أرقام SSN تتغير بين الإصدارات (XP: 0x0025، Win7: 0x0042، Win8: 0x0053، Win10/11: 0x0055). الحل: الحل الديناميكي وقت التشغيل عبر تحليل ntdll في الذاكرة — مثل تقنية Hell\'s Gate.', en:'SSNs shift across versions (XP: 0x0025, Win7: 0x0042, Win8: 0x0053, Win10/11: 0x0055). Fix: dynamic runtime resolution by parsing ntdll in memory — like Hell\'s Gate.'}},
 {q:{ar:'ماذا تفعل السجلات IA32_FMASK وIA32_LSTAR وIA32_STAR؟ ومن يحفظ ماذا؟', en:'What do IA32_FMASK, IA32_LSTAR, IA32_STAR do? Who saves what?'}, a:{ar:'IA32_FMASK: يمسح بتات من RFLAGS لتعطيل المقاطعات وعلم الفخ. IA32_LSTAR: يحقن نقطة دخول النواة nt!KiSystemCall64 في مؤشر التعليمات. IA32_STAR: يزود مقاطع النواة. RCX يحفظ RIP (عنوان الإرجاع) وR11 يحفظ RFLAGS. النتيجة: امتياز مرفوع، مقاطعات مقنعة — أهلاً في Ring 0.', en:'IA32_FMASK: clears RFLAGS bits to disable interrupts and trap flag. IA32_LSTAR: injects nt!KiSystemCall64 into the instruction pointer. IA32_STAR: supplies kernel segments. RCX captures RIP (return address), R11 captures RFLAGS. Result: privilege elevated, interrupts masked — welcome to Ring 0.'}},
 {q:{ar:'ما وظائف KiSystemCall64 الثلاث عند الهبوط؟', en:'What are KiSystemCall64\'s three landing tasks?'}, a:{ar:'1) Stack Switch: الانفصال عن ستاك المستخدم غير الموثوق والالتحاق بستاك نواة آمن. 2) Trap Frame: بناء KTRAP_FRAME يلتقط كل حالة السجلات للاستئناف المطابق. 3) Execution Context: المعالج ينفذ كود نواة موثوقاً على ستاك موثوق.', en:'1) Stack Switch: detach from untrusted user stack, attach to secure kernel stack. 2) Trap Frame: KTRAP_FRAME captures full register state for perfect resume. 3) Execution Context: trusted kernel code on a trusted stack.'}},
 {q:{ar:'ما هي swapgs وماذا يقصد بـ TEB وPCR؟', en:'What is swapgs, and what are TEB and PCR?'}, a:{ar:'swapgs تعيد ربط سجل GS فوراً: في وضع المستخدم يشير إلى TEB (كتلة بيئة الخيط)، وفي النواة إلى PCR (منطقة تحكم المعالج) عبر IA32_KERNEL_GS_BASE. مثال: mov gs:10,rsp يحفظ ستاك المستخدم، وmov rsp,gs:1A8h يحمل ستاك النواة من PRCB.', en:'swapgs instantly remaps GS: user mode → TEB (Thread Environment Block), kernel mode → PCR (Processor Control Region) via IA32_KERNEL_GS_BASE. Example: mov gs:10,rsp saves the user stack; mov rsp,gs:1A8h loads the kernel stack from the PRCB.'}},
 {q:{ar:'كيف يعمل SSDT؟ وما دور البت الأعلى؟ ومن يحميه؟', en:'How does the SSDT work? What is the high bit\'s role? Who protects it?'}, a:{ar:'رقم الخدمة SSN (من EAX) يوجه عبر الجدول: البت الأعلى = 0 → KiServiceTable (النواة الأساسية/ntoskrnl.exe)، البت الأعلى = 1 → W32pServiceTable (الواجهة الرسومية/win32k.sys). الجداول تخزن Offsets مشفرة 32-بت (توفير مساحة + تحصين)، ومحمية بـ Kernel Patch Protection (PatchGuard).', en:'The SSN (from EAX) routes via the table: high bit = 0 → KiServiceTable (core OS/ntoskrnl.exe); high bit = 1 → W32pServiceTable (GUI/win32k.sys). Tables store 32-bit encoded offsets (space-saving + hardening), protected by Kernel Patch Protection (PatchGuard).'}},
 {q:{ar:'ما الفرق بين Nt وZw؟ وما خطورة الخلط بينهما؟', en:'What is the difference between Nt and Zw? What is the danger of confusing them?'}, a:{ar:'Nt: قادم من وضع المستخدم → PreviousMode=UserMode → نقطة التفتيش نشطة: تفرض ProbeForRead/ProbeForWrite للتحقق من سلامة المؤشرات. Zw: النواة تستدعي نفسها → PreviousMode=KernelMode → نقطة التفتيش متجاوزة (موثوق ضمنياً). الخلط بينهما في تعريف مخصص = مصدر كلاسيكي لثغرات تصعيد الامتيازات.', en:'Nt: from user mode → PreviousMode=UserMode → checkpoint ACTIVE, enforcing ProbeForRead/ProbeForWrite. Zw: kernel calling itself → PreviousMode=KernelMode → checkpoint BYPASSED (implicitly trusted). Confusing them in a custom driver is a classic source of privilege-escalation vulnerabilities.'}},
 {q:{ar:'قارن: Standard API / Direct Syscalls / Indirect Syscalls، وما السد الأخير؟', en:'Compare Standard API, Direct Syscalls, Indirect Syscalls — and the ultimate backstop?'}, a:{ar:'Standard: خطر كشف عالٍ، المدافع يضع Hooks في ntdll تلتقط كل شيء. Direct: المهاجم يجمع تعليمة syscall مخصصة متجاوزاً hooks، والمدافع يكشف التنفيذ الشاذ خارج مساحة ntdll. Indirect: يحضر SSN ويقفز داخل ntdll لينفذ التعليمة العتادية (تزييف تدفق شرعي) — أصعب كشفاً. السد الأخير: ETW Threat Intelligence + Kernel Callbacks تراقب بعد عبور الحدود، وPatchGuard يمنع SSDT Hooking.', en:'Standard: high detection risk; defender hooks in user-mode ntdll catch everything. Direct: custom syscall instruction bypasses user-land hooks; defender detects execution outside ntdll space. Indirect: SSN prepared, jumps into ntdll to run the hardware instruction (spoofs legitimate flow) — harder to detect. Ultimate backstop: ETW Threat Intelligence + Kernel Callbacks; PatchGuard blocks SSDT hooking.'}},
 {q:{ar:'ما هو Pico Provider؟ وكيف يتجاوز المسار القياسي؟', en:'What is a Pico Provider, and how does it bypass standard routing?'}, a:{ar:'في WSL 1، ملفات ELF تعمل في Pico Process (عملية مصغرة). تعريف مايكروسوفت (Pico Provider) يترجم ويحاكي سلوك نواة لينكس فورياً، عبر جسر جانبي، متجاوزاً بالكامل توجيه استدعاءات نظام NT القياسية (ntdll→SSDT→NT Kernel).', en:'In WSL 1, ELF binaries run in a Pico Process (minimal process). The Microsoft Pico Provider driver translates and emulates Linux kernel behavior on the fly via a lateral bridge, entirely bypassing standard NT system call routing (ntdll→SSDT→NT Kernel).'}},
 {q:{ar:'اشرح رحلة العودة الأربع خطوات مع قيمة STATUS_SUCCESS.', en:'Explain the four-step return journey, including STATUS_SUCCESS.'}, a:{ar:'1) النتيجة: NTSTATUS (0x00000000 = STATUS_SUCCESS) يوضع في RAX. 2) استعادة السياق: فك Trap Frame يعيد حالة السجلات تماماً. 3) sysretq: تنزل امتياز المعالج عائداً إلى Ring 3. 4) ترجمة Win32: تحويل NTSTATUS إلى Boolean TRUE/FALSE وضبط GetLastError(). الدورة اكتملت.', en:'1) Result: NTSTATUS (0x00000000 = STATUS_SUCCESS) placed in RAX. 2) Context restoration: trap frame unpacked, exact register state restored. 3) sysretq: CPU privilege drops back to Ring 3. 4) Win32 translation: NTSTATUS → boolean TRUE/FALSE, GetLastError() set. The cycle is complete.'}},
],
});
