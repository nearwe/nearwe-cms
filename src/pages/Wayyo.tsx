import { Link, useLocation } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { useEffect, useState } from "react";
import { ArrowRight, CalendarClock, Check, FileSpreadsheet, FolderSync, Laptop, LayoutTemplate, MousePointer2, Play, ShieldCheck, Video, Workflow } from "lucide-react";
import { CtaBand, DownloadButtons, LoveWall, MacWin, Pricing, WayyoShell } from "./wayyo/wayyoShared";


/** Lets visitors drag the floating hero windows around (desktop only). */
function useDraggableFloats() {
    useEffect(() => {
        const items = Array.from(document.querySelectorAll<HTMLElement>(".wy-float"));
        const cleanups = items.map((el) => {
            let startX = 0, startY = 0, baseX = 0, baseY = 0, dragging = false;
            const down = (e: PointerEvent) => {
                if (e.button !== 0) return;
                dragging = true;
                startX = e.clientX; startY = e.clientY;
                baseX = Number(el.dataset.dx || 0); baseY = Number(el.dataset.dy || 0);
                el.setPointerCapture(e.pointerId);
                el.classList.add("is-dragging");
            };
            const move = (e: PointerEvent) => {
                if (!dragging) return;
                const dx = baseX + e.clientX - startX, dy = baseY + e.clientY - startY;
                el.dataset.dx = String(dx); el.dataset.dy = String(dy);
                el.style.translate = `${dx}px ${dy}px`;
            };
            const up = () => { dragging = false; el.classList.remove("is-dragging"); };
            el.addEventListener("pointerdown", down);
            el.addEventListener("pointermove", move);
            el.addEventListener("pointerup", up);
            el.addEventListener("pointercancel", up);
            return () => {
                el.removeEventListener("pointerdown", down);
                el.removeEventListener("pointermove", move);
                el.removeEventListener("pointerup", up);
                el.removeEventListener("pointercancel", up);
            };
        });
        return () => cleanups.forEach((c) => c());
    }, []);
}

/** Scroll to #pricing / #download when the URL hash says so. */
function useHashScroll() {
    const { hash } = useLocation();
    useEffect(() => {
        if (!hash) return;
        const t = window.setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
        return () => window.clearTimeout(t);
    }, [hash]);
}

function Folder({ label }: { label?: string }) {
    return <span className="wy-folder">{label && <small>{label}</small>}</span>;
}

function HeroFloats() {
    return (
        <div className="wy-floats" aria-hidden="true">
            <div className="wy-float f-flow">
                <MacWin title="workflow" caption="morning-setup.mov">
                    <div className="wy-mini-flow">
                        <span>⏰ 9:00 am</span><span>open vs code + chrome</span><span>prepare folders</span><span className="ok">notify ✓</span>
                    </div>
                </MacWin>
            </div>
            <div className="wy-float f-tag-blue"><div className="wy-nametag"><small>HELLO my name is</small><b>wayyo</b></div></div>
            <div className="wy-float f-ai">
                <MacWin title="local ai" caption="local-ai-chat.mov">
                    <div className="wy-mini-chat">
                        <p className="me">summarise this invoice pdf</p>
                        <p className="ai">3 line items · total ₹48,200 · due 20 nov ✓</p>
                        <small>runs on your pc · no cloud</small>
                    </div>
                </MacWin>
            </div>
            <span className="wy-float wy-kao f-k1">^ ω ^</span>
            <span className="wy-float wy-kao f-k2">¯\_(ツ)_/¯</span>
            <span className="wy-float wy-kao f-k3">(¬_¬)</span>
            <span className="wy-float wy-kao f-k4">{"{ ^-^ }"}</span>
            <span className="wy-float wy-orb f-orb" />
            <div className="wy-float f-folder1"><Folder label="invoices" /></div>
            <div className="wy-float f-folder2"><Folder label="reports" /></div>
            <div className="wy-float f-report">
                <MacWin title="report.xlsx" caption="expense-summary.xlsx">
                    <div className="wy-mini-table">
                        {([["travel", 82], ["software", 64], ["office", 41], ["food", 27]] as const).map(([k, v]) => (
                            <div key={k}><span>{k}</span><i style={{ width: `${v}%` }} /><b>₹{(v * 310).toLocaleString("en-IN")}</b></div>
                        ))}
                    </div>
                </MacWin>
            </div>
            <div className="wy-float f-tag-red"><div className="wy-nametag red"><small>HELLO my name is</small><b>wayyo</b></div></div>
            <div className="wy-float f-files">
                <MacWin title="downloads" caption="downloads-sorted.mov">
                    <div className="wy-mini-files">
                        {["pdf", "img", "zip", "xlsx", "docs", "misc"].map((f) => <span key={f}><Folder />{f}</span>)}
                    </div>
                </MacWin>
            </div>
            <div className="wy-float f-meet">
                <MacWin title="meeting" caption="ai-meetings-soon.mov">
                    <div className="wy-mini-meet">
                        <div>{["AK", "PS", "RM", "SJ"].map((x, i) => <span key={x} className={i === 0 ? "on" : undefined}>{x}</span>)}</div>
                        <small>● rec · auto MoM · coming soon</small>
                    </div>
                </MacWin>
            </div>
            <div className="wy-float f-box"><img src="/assets/wayyo-product-box.png" alt="" draggable={false} /></div>
        </div>
    );
}

const workflows = [
    { name: "morning setup", when: "every weekday · 9:00 am", steps: "open apps → prepare files → notify" },
    { name: "downloads organizer", when: "when a new file lands", steps: "sort by type → move into folders" },
    { name: "expense summary", when: "1st of every month", steps: "read csv → group → export xlsx" },
];

function DashboardMock() {
    const [active, setActive] = useState(0);
    useEffect(() => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const t = window.setInterval(() => setActive((a) => (a + 1) % workflows.length), 2400);
        return () => window.clearInterval(t);
    }, []);
    return (
        <div className="wy-dash">
            <aside>
                <b><img src="/logo-bg-trans.png" alt="NearWe Labs" /> wayyo</b>
                {["home", "visual builder", "templates", "schedules", "documents", "local ai", "reports"].map((x, i) => <span key={x} className={i === 0 ? "on" : undefined}>{x}</span>)}
                <small>● local workspace</small>
            </aside>
            <div className="wy-dash-main">
                <div className="wy-dash-hello"><small>good morning 👋</small><h3>3 workflows ready to run</h3></div>
                <div className="wy-dash-stats">
                    <div><small>visual builder</small><b>build</b></div>
                    <div><small>local ai</small><b>review</b></div>
                    <div><small>reports</small><b>export</b></div>
                </div>
                <div className="wy-dash-list">
                    {workflows.map((w, i) => (
                        <div key={w.name} className={i === active ? "is-running" : undefined}>
                            <span className="dot" />
                            <div><b>{w.name}</b><small>{w.when}</small><code>{w.steps}</code></div>
                            <em>{i === active ? "running…" : "ready"}</em>
                        </div>
                    ))}
                </div>
                <p className="wy-dash-note">illustrative preview</p>
            </div>
        </div>
    );
}

const barCommands = [
    { text: "sort my downloads by type", reply: "moved 14 files into 5 folders ✓" },
    { text: "set a timer for 25 minutes", reply: "timer set · 25:00 ✓" },
    { text: "summarise invoice.pdf", reply: "3 items · total ₹48,200 · due 20 nov ✓" },
];

/** Light-theme preview of the wayyo top bar: docked to the top-centre of the screen, rainbow glow underneath. */
function TopBarMock() {
    const [i, setI] = useState(0);
    const [typed, setTyped] = useState(barCommands[0].text.length);
    const [done, setDone] = useState(true);
    useEffect(() => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        let n = 0, t = 0;
        const cmd = barCommands[i].text;
        setDone(false); setTyped(0);
        const tick = () => {
            n += 1; setTyped(n);
            if (n < cmd.length) t = window.setTimeout(tick, 55);
            else t = window.setTimeout(() => { setDone(true); t = window.setTimeout(() => setI((x) => (x + 1) % barCommands.length), 2200); }, 700);
        };
        t = window.setTimeout(tick, 500);
        return () => window.clearTimeout(t);
    }, [i]);
    const cmd = barCommands[i];
    return (
        <div className="wy-desk">
            <div className={`wy-topbar${done ? " is-done" : ""}`}>
                <div className="wy-topbar-row">
                    <img src="/logo-bg-trans.png" alt="" />
                    <p>{cmd.text.slice(0, typed)}<i className="wy-caret" /></p>
                    <span className="wy-topbar-mic" aria-hidden="true">🎙</span>
                </div>
                <div className="wy-topbar-meta">
                    {done ? <b>{cmd.reply}</b> : <span>listening…</span>}
                    <small>ctrl + space</small>
                </div>
                <span className="wy-topbar-glow" />
            </div>
            <div className="wy-desk-icons">{["pdf", "xlsx", "img"].map((x) => <span key={x}><Folder />{x}</span>)}</div>
        </div>
    );
}

const quickFeatures = [
    { icon: Workflow, title: "visual workflows", line: "drag, connect, run. no code needed." },
    { icon: Laptop, title: "local ai", line: "an ai buddy that runs fully on your pc." },
    { icon: LayoutTemplate, title: "24 templates", line: "expenses, invoices, attendance — ready to go." },
    { icon: FileSpreadsheet, title: "csv → xlsx reports", line: "turn messy exports into clean reports." },
    { icon: FolderSync, title: "document library", line: "search, tag and version every file." },
    { icon: CalendarClock, title: "schedules & triggers", line: "runs on time, or the moment a file lands." },
];

function TeachFormPreview({ name, playing, replay = false }: { name: string; playing: boolean; replay?: boolean }) {
    const [elapsed, setElapsed] = useState(0);
    const [reducedMotion] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    useEffect(() => {
        if (!playing || reducedMotion) return;
        const timer = window.setInterval(() => setElapsed((time) => Math.min(time + 80, 7200)), 80);
        return () => window.clearInterval(timer);
    }, [playing, reducedMotion]);
    const time = reducedMotion || (!playing && elapsed === 0) ? 7200 : elapsed;
    const nameActive = time >= 800 && time < 3400;
    const companyActive = time >= 3600 && time < 5400;
    const saved = time >= 6500;
    const typedName = name.slice(0, Math.max(0, Math.floor((time - 1100) / (2100 / Math.max(name.length, 1)))));
    const typedCompany = "NearWe".slice(0, Math.max(0, Math.floor((time - 3900) / 160)));
    return (
        <div className={`wy-teach-form${saved ? " is-saved" : ""}`}>
            <span>Name<b className={nameActive ? "is-typing" : undefined}>{typedName}<i aria-hidden="true" /></b></span>
            <span>Company<b className={companyActive ? "is-typing" : undefined}>{typedCompany}<i aria-hidden="true" /></b></span>
            <span className={`wy-teach-form-submit${time >= 6000 ? " is-clicked" : ""}`}>
                {saved ? <Check size={13} aria-hidden="true" /> : <MousePointer2 size={13} aria-hidden="true" />}
                {saved ? (replay ? "Updated contact saved" : "Contact saved") : "Save contact"}
            </span>
            {playing && !reducedMotion && !saved && <span className={`wy-teach-cursor ${time < 3400 ? "at-name" : time < 5400 ? "at-company" : "at-save"}`} aria-hidden="true">
                <MousePointer2 size={24} fill="white" />
                {((time >= 800 && time < 1200) || (time >= 3600 && time < 4000) || time >= 6000) && <i key={time < 3400 ? "name" : time < 5400 ? "company" : "save"} />}
                <em>{replay ? "Wayyo" : "You"}</em>
            </span>}
            <small className="wy-teach-form-note" aria-live="polite">{saved ? "Saved in this illustrative preview" : replay ? "Wayyo repeats your reviewed steps" : "Teach Mode captures your actions"}</small>
        </div>
    );
}

function TeachMode() {
    const [stage, setStage] = useState(0);
    const [playing, setPlaying] = useState(false);
    const [name, setName] = useState("Priya Shah");
    const [previewRun, setPreviewRun] = useState(0);
    useEffect(() => {
        if (!playing) return;
        const timer = window.setTimeout(() => {
            if (stage < 2) setStage(stage + 1);
            else setPlaying(false);
        }, 8000);
        return () => window.clearTimeout(timer);
    }, [playing, stage, previewRun]);

    return (
        <section className="wy-teach" id="teach-mode" aria-labelledby="teach-mode-title">
            <div className="wy-teach-copy">
                <span className="wy-pill wy-teach-badge">New feature just landed</span>
                <p className="wy-teach-intro">Introducing Wayyo Teach Mode</p>
                <h2 id="teach-mode-title">Teach Wayyo once.<br /><span>Save time every time.</span></h2>
                <p>Turn repetitive desktop tasks into reusable workflows. Start Teach Mode, perform your task, then review and save the steps Wayyo captures. Update the details whenever you need and run it again.</p>
                <p className="wy-teach-captures">Captures clicks, entered text and keyboard shortcuts as editable steps.</p>
                <button type="button" className="wy-teach-watch" aria-controls="teach-mode-preview" onClick={() => { setStage(0); setPreviewRun((run) => run + 1); setPlaying(true); }}>
                    <Play size={15} aria-hidden="true" /> {playing ? "Restart Teach Mode preview" : "Watch Teach Mode"}
                </button>
                <small className="wy-teach-privacy"><ShieldCheck size={15} aria-hidden="true" /> Password field text is never recorded.</small>
            </div>
            <div className="wy-teach-demo" id="teach-mode-preview">
                <MacWin title="wayyo / teach mode">
                    <div className="wy-teach-preview">
                        <div className="wy-teach-status"><span><MousePointer2 size={14} aria-hidden="true" /> contact workflow</span><small>Illustrative preview</small></div>
                        <div className="wy-teach-tabs" role="group" aria-label="Preview steps">
                            {["Show your task", "Review the steps", "Run it again"].map((label, index) => (
                                <button key={label} type="button" aria-pressed={stage === index} onClick={() => { setPlaying(false); setStage(index); }}>
                                    <span>{index + 1}</span>{label}
                                </button>
                            ))}
                        </div>
                        <div className="wy-teach-scene">
                            {stage === 0 ? <>
                                <span className="wy-teach-tag">1 / Show your task</span>
                                <h3>Do it once, just like you always do.</h3>
                                <p>Fill in a contact form while Teach Mode captures the actions.</p>
                                <TeachFormPreview key={`show-${previewRun}`} name="Alex Morgan" playing={playing} />
                            </> : stage === 1 ? <>
                                <span className="wy-teach-tag">2 / Review the steps</span>
                                <h3>Your actions, now an editable workflow.</h3>
                                <p>Review the captured steps and update the name for the next run.</p>
                                <ol className="wy-teach-steps"><li>Click the Name field</li><li><label htmlFor="teach-preview-name">Enter text <input id="teach-preview-name" value={name} maxLength={60} onChange={(event) => setName(event.target.value)} /></label></li><li>Enter company: NearWe</li><li>Click Save contact</li></ol>
                            </> : <>
                                <span className="wy-teach-tag">3 / Run it again</span>
                                <h3>Same task. Updated details.</h3>
                                <p>The saved workflow repeats the steps with your reviewed values.</p>
                                <TeachFormPreview key={`replay-${previewRun}`} name={name.trim() || "New contact"} playing={playing} replay />
                            </>}
                        </div>
                        <div className="wy-teach-demo-footer"><span>{playing ? "Playing · 24-second preview" : "Explore each step above"}</span>{playing && <button type="button" onClick={() => setPlaying(false)}>Pause preview</button>}</div>
                    </div>
                </MacWin>
                <p className="wy-teach-support">Works with supported Windows app controls. Some steps may need adjustment.</p>
            </div>
        </section>
    );
}

export default function Wayyo() {
    useDraggableFloats();
    useHashScroll();
    return (
        <WayyoShell>
            <Helmet>
                <meta name="application-name" content="Wayyo" />
                <meta name="theme-color" content="#3559C7" />
                <link rel="icon" type="image/png" href="/wayyo-icon-cobalt.png" />
                {/* SoftwareApplication JSON-LD lives in src/utils/routeMetadata.json (pre-rendered at build). */}
            </Helmet>

            <section className="wy-hero" id="download">
                <HeroFloats />
                <div className="wy-hero-center">
                    <h1>Wayyo AI</h1>
                    <p>Your personal ai that puts your windows pc on autopilot</p>
                    <DownloadButtons />
                </div>
            </section>

            <section className="wy-showcase">
                <figure className="wy-topbar-fig">
                    <TopBarMock />
                </figure>
                <MacWin title="wayyo.exe" className="wy-win-hero">
                    <DashboardMock />
                </MacWin>
            </section>

            <section className="wy-quick">
                <div className="wy-quick-head">
                    <span className="wy-pill">features</span>
                    <h2>small tasks. done for you.</h2>
                </div>
                <div className="wy-quick-grid">
                    {quickFeatures.map(({ icon: Icon, title, line }) => (
                        <Link to="/wayyo/features" key={title} className="wy-quick-card">
                            <span><Icon size={18} /></span>
                            <div><b>{title}</b><p>{line}</p></div>
                        </Link>
                    ))}
                </div>
                <div className="wy-quick-more">
                    <Link to="/wayyo/features">see every feature <ArrowRight size={14} /></Link>
                    <Link to="/wayyo/meetings"><Video size={14} /> ai meetings — coming soon <ArrowRight size={14} /></Link>
                </div>
            </section>

            <TeachMode />
            <LoveWall />
            <Pricing />
            <CtaBand />
        </WayyoShell>
    );
}
