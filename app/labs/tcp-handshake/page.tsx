"use client";

import { useMemo, useState, type ReactNode } from "react";
import {
  CheckCircle2,
  Clock,
  Radio,
  RotateCcw,
  Server,
  ShieldCheck,
  Trophy,
  Wifi,
} from "lucide-react";

type Direction = "client-to-server" | "server-to-client" | "lost" | "timeout" | "failure" | "established" | "udp";

type SimulationStep = {
  title: string;
  packet: string;
  direction: Direction;
  explanation: string;
};

type Simulation = {
  id: string;
  name: string;
  description: string;
  steps: SimulationStep[];
};

type Challenge = {
  question: string;
  options: string[];
  answer: string;
  explanation: string;
};

type KnowledgeQuestion = Challenge & {
  type: "multiple_choice" | "true_false";
};

function shuffleOptions(options: string[]): string[] {
  const shuffled = [...options];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[index]];
  }
  return shuffled;
}

const simulations: Simulation[] = [
  {
    id: "normal",
    name: "Normal Flow",
    description: "SYN -> SYN-ACK -> ACK -> connection established.",
    steps: [
      { title: "Client sends SYN", packet: "SYN", direction: "client-to-server", explanation: "The client asks to open a TCP connection and synchronize starting sequence numbers." },
      { title: "Server replies SYN-ACK", packet: "SYN-ACK", direction: "server-to-client", explanation: "The server confirms the SYN and sends its own synchronize request back." },
      { title: "Client sends ACK", packet: "ACK", direction: "client-to-server", explanation: "The client acknowledges the server response, completing the handshake." },
      { title: "Connection established", packet: "READY", direction: "established", explanation: "Both sides are ready. Reliable data transfer can begin." },
    ],
  },
  {
    id: "loss",
    name: "Packet Loss",
    description: "A SYN disappears, so TCP retransmits.",
    steps: [
      { title: "Client sends SYN", packet: "SYN", direction: "client-to-server", explanation: "The client sends the first handshake packet toward the server." },
      { title: "Packet is lost", packet: "LOST", direction: "lost", explanation: "The SYN does not arrive. TCP must recover instead of assuming success." },
      { title: "Retransmission occurs", packet: "SYN", direction: "client-to-server", explanation: "The client sends SYN again because no response arrived in time." },
      { title: "Server replies SYN-ACK", packet: "SYN-ACK", direction: "server-to-client", explanation: "The server receives the retransmitted SYN and replies normally." },
      { title: "Client sends ACK", packet: "ACK", direction: "client-to-server", explanation: "The client completes the handshake after receiving SYN-ACK." },
    ],
  },
  {
    id: "timeout",
    name: "Timeout",
    description: "No response arrives before the timer expires.",
    steps: [
      { title: "Client sends SYN", packet: "SYN", direction: "client-to-server", explanation: "The client starts the connection attempt." },
      { title: "No response", packet: "WAIT", direction: "timeout", explanation: "The client waits for SYN-ACK, but nothing comes back." },
      { title: "Timer runs out", packet: "TIMEOUT", direction: "timeout", explanation: "TCP uses timers so a connection attempt does not wait forever." },
      { title: "SYN resent", packet: "SYN", direction: "client-to-server", explanation: "After timeout, TCP retransmits the SYN packet." },
    ],
  },
  {
    id: "failure",
    name: "Connection Failure",
    description: "Repeated silence leads to a failed connection.",
    steps: [
      { title: "Client sends SYN", packet: "SYN", direction: "client-to-server", explanation: "The client tries to begin a TCP session." },
      { title: "No response", packet: "WAIT", direction: "timeout", explanation: "The server might be offline, blocked by a firewall, or unreachable." },
      { title: "Retry limit reached", packet: "FAILED", direction: "failure", explanation: "After retries fail, TCP reports that the connection could not be established." },
      { title: "Failure shown", packet: "ERROR", direction: "failure", explanation: "Applications usually show a timeout or connection error to the user." },
    ],
  },
  {
    id: "tcp-udp",
    name: "TCP vs UDP",
    description: "TCP handshakes first; UDP sends immediately.",
    steps: [
      { title: "TCP starts with SYN", packet: "TCP SYN", direction: "client-to-server", explanation: "TCP checks that the other side is reachable before data transfer." },
      { title: "TCP completes handshake", packet: "SYN-ACK / ACK", direction: "established", explanation: "TCP creates a stateful connection before sending application data." },
      { title: "UDP sends directly", packet: "UDP DATA", direction: "udp", explanation: "UDP does not perform a handshake. It sends data without confirming a connection first." },
      { title: "Visual difference", packet: "COMPARE", direction: "udp", explanation: "TCP favors reliability. UDP favors lower overhead and speed." },
    ],
  },
];

const miniChallenges: Challenge[] = [
  { question: "Which packet starts a TCP 3-way handshake?", options: ["ACK", "SYN", "FIN", "RST"], answer: "SYN", explanation: "The client starts by sending SYN." },
  { question: "Which packet is sent second in the normal handshake?", options: ["SYN", "SYN-ACK", "ACK", "FIN"], answer: "SYN-ACK", explanation: "The server replies with SYN-ACK after receiving SYN." },
  { question: "Which packet completes the normal handshake?", options: ["SYN", "SYN-ACK", "ACK", "UDP"], answer: "ACK", explanation: "The client sends ACK to finish setup." },
  { question: "What is the correct normal packet order?", options: ["ACK -> SYN -> SYN-ACK", "SYN -> SYN-ACK -> ACK", "SYN-ACK -> SYN -> ACK", "FIN -> ACK -> SYN"], answer: "SYN -> SYN-ACK -> ACK", explanation: "TCP setup follows SYN, SYN-ACK, then ACK." },
  { question: "Who sends the first packet?", options: ["Server", "Router", "Client", "DNS resolver"], answer: "Client", explanation: "The client initiates the connection with SYN." },
  { question: "Who sends the final packet in the normal handshake?", options: ["Client", "Server", "Switch", "Firewall"], answer: "Client", explanation: "The client sends the final ACK." },
  { question: "If the first SYN is lost, what should TCP do?", options: ["Give up immediately", "Retransmit SYN", "Send FIN", "Switch to UDP"], answer: "Retransmit SYN", explanation: "TCP retransmits when expected responses do not arrive." },
  { question: "If SYN-ACK never reaches the client, what is missing?", options: ["Server reply", "Client ACK", "UDP header", "DNS answer"], answer: "Server reply", explanation: "SYN-ACK is the server's handshake response." },
  { question: "If the final ACK is missing, what may the server still be waiting for?", options: ["Client confirmation", "MAC address", "HTTP body", "FIN packet"], answer: "Client confirmation", explanation: "ACK confirms the server's SYN-ACK." },
  { question: "What does a timeout mean in this lab?", options: ["The packet was encrypted", "No expected response arrived in time", "The server sent data", "UDP was selected"], answer: "No expected response arrived in time", explanation: "Timeouts happen when TCP waits too long for a response." },
  { question: "What often happens after a SYN timeout?", options: ["SYN is resent", "ACK is deleted", "HTTP starts", "DNS closes"], answer: "SYN is resent", explanation: "TCP commonly retries by retransmitting." },
  { question: "Why does TCP use timers?", options: ["To choose a website", "To avoid waiting forever", "To compress images", "To change IP addresses"], answer: "To avoid waiting forever", explanation: "Timers let TCP recover from silence." },
  { question: "Which protocol uses a handshake before reliable data transfer?", options: ["TCP", "UDP", "ICMP", "ARP"], answer: "TCP", explanation: "TCP establishes a connection before data transfer." },
  { question: "Which protocol sends without a 3-way handshake?", options: ["TCP", "UDP", "TLS", "SSH"], answer: "UDP", explanation: "UDP is connectionless." },
  { question: "Which is usually better when reliability matters?", options: ["TCP", "UDP", "ARP", "NTP only"], answer: "TCP", explanation: "TCP provides reliability features like acknowledgement and retransmission." },
  { question: "A web browser opening HTTPS usually relies on which transport protocol?", options: ["TCP", "UDP", "ARP", "ICMP"], answer: "TCP", explanation: "Most HTTPS traffic uses TCP before TLS is established." },
  { question: "A live voice call may prefer UDP because it values what?", options: ["Lower delay", "More handshakes", "Longer setup", "Guaranteed ordering"], answer: "Lower delay", explanation: "Real-time apps may prefer speed over perfect reliability." },
  { question: "A firewall blocking a server port may cause what?", options: ["No response to SYN", "Instant ACK success", "UDP handshake", "More DNS records"], answer: "No response to SYN", explanation: "Blocked traffic can make the client wait and time out." },
  { question: "What is the main purpose of the TCP handshake?", options: ["To establish a reliable connection", "To draw a webpage", "To encrypt files", "To assign usernames"], answer: "To establish a reliable connection", explanation: "The handshake prepares both sides for reliable communication." },
  { question: "Why does the handshake happen before application data?", options: ["To confirm both sides are ready", "To hide the IP address", "To delete old packets", "To skip routing"], answer: "To confirm both sides are ready", explanation: "Data should start only after the connection is established." },
];

const knowledgeQuestions: KnowledgeQuestion[] = [
  { type: "multiple_choice", question: "What does SYN mean?", options: ["Synchronize", "System Yield Notice", "Secure Your Network", "Server Yield Name"], answer: "Synchronize", explanation: "SYN synchronizes sequence numbers during setup." },
  { type: "multiple_choice", question: "What does SYN-ACK combine?", options: ["A SYN and an acknowledgement", "Two FIN packets", "UDP and TCP", "DNS and ARP"], answer: "A SYN and an acknowledgement", explanation: "The server acknowledges SYN and sends its own SYN." },
  { type: "multiple_choice", question: "What does ACK mean?", options: ["Acknowledgement", "Access Control Key", "Active Client Kernel", "Application Check"], answer: "Acknowledgement", explanation: "ACK confirms receipt of previous data or handshake packet." },
  { type: "true_false", question: "The normal TCP handshake order is SYN, SYN-ACK, ACK.", options: ["True", "False"], answer: "True", explanation: "That is the standard 3-way handshake sequence." },
  { type: "multiple_choice", question: "Which side usually sends the first SYN?", options: ["Client", "Server", "Router", "Switch"], answer: "Client", explanation: "The client initiates the connection." },
  { type: "multiple_choice", question: "Which side sends SYN-ACK?", options: ["Server", "Client", "Browser cache", "DNS server only"], answer: "Server", explanation: "The server replies to the client's SYN." },
  { type: "multiple_choice", question: "Which packet tells the server the client received SYN-ACK?", options: ["ACK", "SYN", "FIN", "RST"], answer: "ACK", explanation: "The final ACK confirms the server response." },
  { type: "true_false", question: "TCP is designed to provide more reliability than UDP.", options: ["True", "False"], answer: "True", explanation: "TCP includes acknowledgements, ordering, and retransmission." },
  { type: "multiple_choice", question: "What can TCP do when a packet is lost?", options: ["Retransmit", "Ignore forever", "Disable routing", "Become ARP"], answer: "Retransmit", explanation: "Retransmission is a key TCP recovery behavior." },
  { type: "multiple_choice", question: "What is a timeout?", options: ["A response did not arrive in time", "A successful login", "A DNS zone", "A packet encryption method"], answer: "A response did not arrive in time", explanation: "Timeouts help TCP detect missing responses." },
  { type: "true_false", question: "UDP uses the same 3-way handshake as TCP.", options: ["True", "False"], answer: "False", explanation: "UDP is connectionless and sends without a TCP-style handshake." },
  { type: "multiple_choice", question: "Which protocol is connection-oriented?", options: ["TCP", "UDP", "ICMP", "ARP"], answer: "TCP", explanation: "TCP establishes connection state." },
  { type: "multiple_choice", question: "Which protocol is connectionless?", options: ["UDP", "TCP", "TLS", "SSH"], answer: "UDP", explanation: "UDP sends packets without establishing a connection." },
  { type: "multiple_choice", question: "Which is a real-world TCP use case?", options: ["Loading most websites", "Broadcasting ARP only", "Replacing IP addresses", "Drawing icons"], answer: "Loading most websites", explanation: "HTTP/HTTPS commonly runs over TCP." },
  { type: "multiple_choice", question: "Which is a real-world UDP use case?", options: ["Live voice/video traffic", "TCP handshake", "File permission changes", "Browser bookmarks"], answer: "Live voice/video traffic", explanation: "Some real-time apps use UDP to reduce delay." },
  { type: "true_false", question: "A missing SYN-ACK can lead to retransmission.", options: ["True", "False"], answer: "True", explanation: "If the client gets no response, it may resend SYN." },
  { type: "multiple_choice", question: "What might cause connection failure?", options: ["Server offline", "Correct SYN-ACK", "Final ACK received", "Open service ready"], answer: "Server offline", explanation: "An unreachable server can cause repeated timeouts and failure." },
  { type: "multiple_choice", question: "What does TCP need before sending reliable application data?", options: ["Established connection", "A UDP shortcut", "A printer", "A screenshot"], answer: "Established connection", explanation: "TCP prepares both sides first." },
  { type: "true_false", question: "The handshake confirms both endpoints can communicate.", options: ["True", "False"], answer: "True", explanation: "Each side sends and receives packets during setup." },
  { type: "multiple_choice", question: "What is the third handshake packet?", options: ["ACK", "SYN", "SYN-ACK", "FIN"], answer: "ACK", explanation: "The client sends ACK third." },
  { type: "multiple_choice", question: "What packet may close a TCP connection later?", options: ["FIN", "SYN", "DNS", "UDP"], answer: "FIN", explanation: "FIN is used in TCP connection termination, not setup." },
  { type: "true_false", question: "FIN is part of the TCP 3-way handshake setup.", options: ["True", "False"], answer: "False", explanation: "FIN is used for connection teardown." },
  { type: "multiple_choice", question: "What does packet loss mean?", options: ["A packet does not reach its destination", "A packet becomes faster", "A server changes color", "A file is renamed"], answer: "A packet does not reach its destination", explanation: "Loss means expected traffic fails to arrive." },
  { type: "multiple_choice", question: "Why is ACK important?", options: ["It confirms receipt", "It starts DNS", "It blocks all traffic", "It replaces SYN"], answer: "It confirms receipt", explanation: "ACK tells the peer a packet was received." },
  { type: "true_false", question: "TCP can detect some missing packets through acknowledgements and timers.", options: ["True", "False"], answer: "True", explanation: "ACKs and timers help TCP infer loss." },
  { type: "multiple_choice", question: "Which simulation shows TCP giving up?", options: ["Connection Failure", "Normal Flow", "TCP vs UDP", "Packet Success"], answer: "Connection Failure", explanation: "The failure simulation shows retries ending without success." },
  { type: "multiple_choice", question: "Which simulation compares connection setup with direct send?", options: ["TCP vs UDP", "Packet Loss", "Timeout", "Connection Failure"], answer: "TCP vs UDP", explanation: "It shows TCP setup beside UDP direct sending." },
  { type: "multiple_choice", question: "What does retransmission improve?", options: ["Reliability", "Screen brightness", "Keyboard input", "Domain pricing"], answer: "Reliability", explanation: "Resending can recover from packet loss." },
  { type: "true_false", question: "A TCP timeout always means the server is malicious.", options: ["True", "False"], answer: "False", explanation: "Timeouts can be caused by loss, firewalls, outages, or congestion." },
  { type: "multiple_choice", question: "Which packet is both a SYN and an acknowledgement?", options: ["SYN-ACK", "ACK", "FIN", "RST"], answer: "SYN-ACK", explanation: "SYN-ACK has both roles in the handshake." },
  { type: "multiple_choice", question: "What is connection lifecycle?", options: ["Setup, data transfer, and teardown", "Only DNS lookup", "Only file upload", "Only encryption"], answer: "Setup, data transfer, and teardown", explanation: "TCP connections are opened, used, and later closed." },
  { type: "true_false", question: "The TCP handshake is educationally safe to simulate without real hacking tools.", options: ["True", "False"], answer: "True", explanation: "This lab visualizes networking concepts only." },
  { type: "multiple_choice", question: "What is the best description of TCP setup?", options: ["A reliability agreement before data", "A password attack", "A graphics render", "A payment flow"], answer: "A reliability agreement before data", explanation: "The handshake prepares both endpoints for reliable communication." },
  { type: "multiple_choice", question: "If a client sends SYN and gets no answer, what should you suspect first?", options: ["Reachability or filtering issue", "Perfect connection", "Final ACK received", "UDP success"], answer: "Reachability or filtering issue", explanation: "No answer can mean the server, route, or firewall is blocking the response." },
  { type: "true_false", question: "After SYN, SYN-ACK, and ACK, the connection is established.", options: ["True", "False"], answer: "True", explanation: "That completes the TCP 3-way handshake." },
];

if (simulations.length !== 5 || miniChallenges.length !== 20 || knowledgeQuestions.length !== 35) {
  throw new Error("TCP lab content counts are invalid. Expected 5 simulations, 20 challenges, and 35 questions.");
}

export default function TcpHandshakeLabPage() {
  // TODO: Re-enable Auth.js authentication before production.
  const [simulationId, setSimulationId] = useState(simulations[0].id);
  const [stepIndex, setStepIndex] = useState(-1);
  const [completedSimulations, setCompletedSimulations] = useState<Record<string, boolean>>({});
  const [challengeIndex, setChallengeIndex] = useState(0);
  const [challengeAnswers, setChallengeAnswers] = useState<Record<number, string>>({});
  const [questionIndex, setQuestionIndex] = useState(0);
  const [questionAnswers, setQuestionAnswers] = useState<Record<number, string>>({});
  const [shownQuestionAnswers, setShownQuestionAnswers] = useState<Record<number, boolean>>({});
  const shuffledChallengeOptions = useMemo(
    () => miniChallenges.map((challenge) => shuffleOptions(challenge.options)),
    [],
  );
  const shuffledKnowledgeOptions = useMemo(
    () => knowledgeQuestions.map((question) => shuffleOptions(question.options)),
    [],
  );

  const simulation = simulations.find((item) => item.id === simulationId) ?? simulations[0];
  const activeStep = stepIndex >= 0 ? simulation.steps[stepIndex] : null;
  const simulationComplete = stepIndex === simulation.steps.length - 1;
  const currentChallenge = miniChallenges[challengeIndex];
  const currentQuestion = knowledgeQuestions[questionIndex];
  const exploredCount = Object.keys(completedSimulations).filter((id) => completedSimulations[id]).length;
  const challengeCount = Object.keys(challengeAnswers).length;
  const questionCount = Object.keys(questionAnswers).length;
  const labCompleted = exploredCount === 5 && challengeCount === 20 && questionCount === 35;

  const selectSimulation = (id: string) => {
    setSimulationId(id);
    setStepIndex(-1);
  };

  const startSimulation = () => setStepIndex(0);
  const nextStep = () => {
    setStepIndex((current) => {
      const next = Math.min(current + 1, simulation.steps.length - 1);
      if (next === simulation.steps.length - 1) {
        setCompletedSimulations((done) => ({ ...done, [simulation.id]: true }));
      }
      return next;
    });
  };
  const resetSimulation = () => setStepIndex(-1);

  const answerChallenge = (answer: string) => {
    setChallengeAnswers((current) => ({ ...current, [challengeIndex]: answer }));
  };

  const answerQuestion = (answer: string) => {
    setQuestionAnswers((current) => ({ ...current, [questionIndex]: answer }));
  };

  const questionProgress = (questionCount / knowledgeQuestions.length) * 100;
  const challengeProgress = (challengeCount / miniChallenges.length) * 100;
  const simulationProgress = (exploredCount / simulations.length) * 100;

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#070b15] text-white">
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(34,211,238,0.18),transparent_38%),radial-gradient(circle_at_80%_30%,rgba(139,92,246,0.22),transparent_36%)]" />
        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <div className="mb-5 flex flex-wrap gap-3">
              <Pill icon={<ShieldCheck className="h-3.5 w-3.5" />} label="Difficulty: Beginner" />
              <Pill icon={<Clock className="h-3.5 w-3.5" />} label="Estimated time: 10 minutes" />
              <Pill icon={<Trophy className="h-3.5 w-3.5" />} label="+150 XP / TCP Expert" />
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
              TCP 3-Way Handshake
            </h1>
            <p className="mt-4 max-w-2xl text-base text-slate-300 sm:text-lg">
              Learn how devices create a reliable network connection through simulations, challenges, and a deep knowledge check.
            </p>
          </div>
        </div>
      </section>

      <main className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:px-8">
        <ProgressOverview
          simulationProgress={simulationProgress}
          challengeProgress={challengeProgress}
          questionProgress={questionProgress}
          exploredCount={exploredCount}
          challengeCount={challengeCount}
          questionCount={questionCount}
        />

        <section className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl">
          <h2 className="text-xl font-bold">Theory: What is happening?</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {[
              ["SYN", "The client says: I want to start a TCP connection."],
              ["SYN-ACK", "The server says: I received your request, and I am ready too."],
              ["ACK", "The client says: I received your reply. We can now communicate."],
              ["Why it matters", "The handshake checks that both devices are reachable and ready before reliable data transfer begins."],
            ].map(([title, body]) => (
              <div key={title} className="rounded-xl border border-cyan-400/15 bg-[#0a1020] p-4">
                <h3 className="font-semibold text-cyan-200">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-300">{body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <h2 className="text-xl font-bold">Multi-Simulation System</h2>
              <p className="mt-1 text-sm text-slate-400">
                Switch simulations, step through packets, and explore each scenario.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
              {simulations.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectSimulation(item.id)}
                  className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                    simulationId === item.id
                      ? "border-cyan-300 bg-cyan-500/20 text-cyan-100"
                      : "border-white/10 bg-[#0a1020] text-slate-300 hover:border-cyan-400/50"
                  }`}
                >
                  {item.name}
                  {completedSimulations[item.id] && <CheckCircle2 className="ml-1 inline h-3.5 w-3.5 text-emerald-300" />}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 rounded-xl border border-white/10 bg-[#0a1020] p-4">
            <h3 className="font-semibold text-white">{simulation.name}</h3>
            <p className="mt-1 text-sm text-slate-400">{simulation.description}</p>
          </div>

          {simulation.id === "tcp-udp" ? (
            <TcpUdpSplit activeStep={activeStep} />
          ) : (
            <div className="mt-8 grid grid-cols-[1fr_auto_1fr] items-center gap-4">
              <Device label="Client" icon="client" />
              <PacketLane activeStep={activeStep} />
              <Device label="Server" icon="server" />
            </div>
          )}

          <div className="mt-6 flex flex-wrap gap-2">
            <button type="button" onClick={startSimulation} className="rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 px-4 py-2 text-sm font-semibold">
              Start
            </button>
            <button
              type="button"
              onClick={nextStep}
              disabled={stepIndex < 0 || simulationComplete}
              className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold disabled:opacity-50"
            >
              Next Step
            </button>
            <button type="button" onClick={resetSimulation} className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold">
              <RotateCcw className="h-4 w-4" />
              Reset
            </button>
          </div>

          <div className="mt-6 rounded-xl border border-violet-400/20 bg-[#0a1020] p-4">
            {activeStep ? (
              <>
                <p className="text-xs font-semibold uppercase tracking-wide text-violet-200">
                  Step {stepIndex + 1} of {simulation.steps.length}
                </p>
                <h3 className="mt-1 text-lg font-semibold">{activeStep.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-300">{activeStep.explanation}</p>
              </>
            ) : (
              <p className="text-sm text-slate-300">Press Start to run this simulation.</p>
            )}
          </div>
        </section>

        <LearningCard
          title="Mini Challenges"
          progressLabel={`Challenge ${challengeIndex + 1} of ${miniChallenges.length}`}
          progress={challengeProgress}
          onPrevious={() => setChallengeIndex((index) => Math.max(index - 1, 0))}
          onNext={() => setChallengeIndex((index) => Math.min(index + 1, miniChallenges.length - 1))}
          previousDisabled={challengeIndex === 0}
          nextDisabled={challengeIndex === miniChallenges.length - 1}
        >
          <QuestionBlock
            question={currentChallenge.question}
            options={shuffledChallengeOptions[challengeIndex]}
            selected={challengeAnswers[challengeIndex]}
            answer={currentChallenge.answer}
            explanation={currentChallenge.explanation}
            onAnswer={answerChallenge}
            showAnswer={false}
          />
        </LearningCard>

        <LearningCard
          title="Knowledge Check"
          progressLabel={`Question ${questionIndex + 1} of ${knowledgeQuestions.length}`}
          progress={questionProgress}
          onPrevious={() => setQuestionIndex((index) => Math.max(index - 1, 0))}
          onNext={() => setQuestionIndex((index) => Math.min(index + 1, knowledgeQuestions.length - 1))}
          previousDisabled={questionIndex === 0}
          nextDisabled={questionIndex === knowledgeQuestions.length - 1}
        >
          <div className="mb-3 text-xs font-semibold uppercase tracking-wide text-cyan-200">
            {currentQuestion.type === "true_false" ? "True / False" : "Multiple Choice"}
          </div>
          <QuestionBlock
            question={currentQuestion.question}
            options={shuffledKnowledgeOptions[questionIndex]}
            selected={questionAnswers[questionIndex]}
            answer={currentQuestion.answer}
            explanation={currentQuestion.explanation}
            onAnswer={answerQuestion}
            showAnswer={shownQuestionAnswers[questionIndex]}
            onToggleAnswer={() =>
              setShownQuestionAnswers((current) => ({
                ...current,
                [questionIndex]: !current[questionIndex],
              }))
            }
          />
        </LearningCard>

        <section className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl">
          <h2 className="text-xl font-bold">Completion</h2>
          {labCompleted ? (
            <div className="mt-5 rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-5">
              <Trophy className="h-8 w-8 text-emerald-300" />
              <h3 className="mt-3 text-lg font-bold text-emerald-100">Lab Completed</h3>
              <p className="mt-2 text-sm text-emerald-200">Award: +150 XP</p>
              <p className="text-sm text-emerald-200">Badge: TCP Expert</p>
            </div>
          ) : (
            <p className="mt-4 text-sm leading-6 text-slate-300">
              Explore all 5 simulations, complete all 20 mini challenges, and attempt all 35 knowledge check questions to unlock TCP Expert.
            </p>
          )}
        </section>
      </main>
    </div>
  );
}

function Pill({ icon, label }: { icon: ReactNode; label: string }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/40 bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-200">
      {icon}
      {label}
    </span>
  );
}

function ProgressOverview({
  simulationProgress,
  challengeProgress,
  questionProgress,
  exploredCount,
  challengeCount,
  questionCount,
}: {
  simulationProgress: number;
  challengeProgress: number;
  questionProgress: number;
  exploredCount: number;
  challengeCount: number;
  questionCount: number;
}) {
  return (
    <section className="grid gap-4 md:grid-cols-3">
      <ProgressPanel label={`Simulations ${exploredCount}/5`} value={simulationProgress} />
      <ProgressPanel label={`Challenges ${challengeCount}/20`} value={challengeProgress} />
      <ProgressPanel label={`Questions ${questionCount}/35`} value={questionProgress} />
    </section>
  );
}

function ProgressPanel({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl">
      <div className="flex items-center justify-between text-sm">
        <span className="font-semibold text-white">{label}</span>
        <span className="text-cyan-200">{Math.round(value)}%</span>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
        <div className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-violet-500 transition-all" style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

function LearningCard({
  title,
  progressLabel,
  progress,
  children,
  onPrevious,
  onNext,
  previousDisabled,
  nextDisabled,
}: {
  title: string;
  progressLabel: string;
  progress: number;
  children: ReactNode;
  onPrevious: () => void;
  onNext: () => void;
  previousDisabled: boolean;
  nextDisabled: boolean;
}) {
  return (
    <section className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold">{title}</h2>
          <p className="mt-1 text-sm text-slate-400">{progressLabel}</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={onPrevious} disabled={previousDisabled} className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold disabled:opacity-50">
            Previous
          </button>
          <button type="button" onClick={onNext} disabled={nextDisabled} className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold disabled:opacity-50">
            Next
          </button>
        </div>
      </div>
      <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
        <div className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-violet-500 transition-all" style={{ width: `${progress}%` }} />
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function QuestionBlock({
  question,
  options,
  selected,
  answer,
  explanation,
  onAnswer,
  showAnswer,
  onToggleAnswer,
}: {
  question: string;
  options: string[];
  selected?: string;
  answer: string;
  explanation: string;
  onAnswer: (answer: string) => void;
  showAnswer?: boolean;
  onToggleAnswer?: () => void;
}) {
  return (
    <div>
      <p className="text-base font-semibold text-white">{question}</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {options.map((option) => {
          const isSelected = selected === option;
          const isCorrect = option === answer;
          return (
            <button
              key={option}
              type="button"
              onClick={() => onAnswer(option)}
              className={`rounded-xl border px-4 py-3 text-left text-sm font-semibold transition ${
                isSelected
                  ? isCorrect
                    ? "border-emerald-400 bg-emerald-500/15 text-emerald-100"
                    : "border-red-400 bg-red-500/15 text-red-100"
                  : "border-white/10 bg-[#0a1020] text-slate-200 hover:border-cyan-400/50"
              }`}
            >
              {option}
            </button>
          );
        })}
      </div>

      {onToggleAnswer && (
        <button type="button" onClick={onToggleAnswer} className="mt-4 rounded-lg border border-cyan-400/30 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-100">
          {showAnswer ? "Hide Answer" : "Show Answer"}
        </button>
      )}

      {(selected || showAnswer) && (
        <div className="mt-4 rounded-xl border border-emerald-400/20 bg-emerald-500/10 p-4 text-sm text-emerald-100">
          <p><span className="font-semibold">Answer:</span> {answer}</p>
          <p className="mt-1 text-emerald-100/90">{explanation}</p>
        </div>
      )}
    </div>
  );
}

function Device({ label, icon }: { label: string; icon: "client" | "server" }) {
  const Icon = icon === "client" ? Wifi : Server;
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-cyan-400/20 bg-[#0a1020] p-4 text-center">
      <div className="rounded-xl border border-cyan-400/30 bg-cyan-500/10 p-4 text-cyan-200">
        <Icon className="h-8 w-8" />
      </div>
      <p className="text-sm font-semibold">{label}</p>
    </div>
  );
}

function PacketLane({ activeStep }: { activeStep: SimulationStep | null }) {
  const isReverse = activeStep?.direction === "server-to-client";
  const isCentered = activeStep?.direction === "established" || activeStep?.direction === "lost" || activeStep?.direction === "timeout" || activeStep?.direction === "failure";
  return (
    <div className="relative flex min-h-28 w-28 items-center justify-center sm:w-64">
      <div className="absolute left-0 right-0 top-1/2 h-px bg-gradient-to-r from-cyan-400/20 via-violet-400/80 to-cyan-400/20" />
      {activeStep && (
        <div
          className={`absolute top-1/2 -mt-5 rounded-full border px-3 py-2 text-xs font-bold shadow-lg transition-all duration-700 ${
            activeStep.direction === "failure"
              ? "left-1/2 -translate-x-1/2 border-red-400 bg-red-500/20 text-red-100"
              : activeStep.direction === "lost" || activeStep.direction === "timeout"
                ? "left-1/2 -translate-x-1/2 border-amber-400 bg-amber-500/20 text-amber-100"
                : isCentered
                  ? "left-1/2 -translate-x-1/2 border-emerald-400 bg-emerald-500/20 text-emerald-100"
                  : isReverse
                    ? "right-3 animate-pulse border-violet-400 bg-violet-500/20 text-violet-100"
                    : "left-3 animate-pulse border-cyan-400 bg-cyan-500/20 text-cyan-100"
          }`}
        >
          {activeStep.packet}
        </div>
      )}
      <div className="absolute -bottom-1 text-xs text-slate-500">
        {activeStep ? activeStep.direction.replaceAll("-", " ") : "Packet path"}
      </div>
    </div>
  );
}

function TcpUdpSplit({ activeStep }: { activeStep: SimulationStep | null }) {
  return (
    <div className="mt-8 grid gap-4 lg:grid-cols-2">
      <div className="rounded-2xl border border-cyan-400/20 bg-[#0a1020] p-4">
        <h3 className="font-semibold text-cyan-200">TCP: handshake first</h3>
        <div className="mt-5 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
          <Device label="TCP Client" icon="client" />
          <PacketLane activeStep={activeStep?.direction === "udp" ? null : activeStep} />
          <Device label="TCP Server" icon="server" />
        </div>
      </div>
      <div className="rounded-2xl border border-violet-400/20 bg-[#0a1020] p-4">
        <h3 className="font-semibold text-violet-200">UDP: direct send</h3>
        <div className="mt-5 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
          <Device label="UDP Sender" icon="client" />
          <div className="relative flex min-h-28 w-28 items-center justify-center sm:w-48">
            <div className="absolute left-0 right-0 top-1/2 h-px bg-gradient-to-r from-violet-400/20 via-violet-400/80 to-violet-400/20" />
            <div className="absolute left-3 top-1/2 -mt-5 rounded-full border border-violet-400 bg-violet-500/20 px-3 py-2 text-xs font-bold text-violet-100 shadow-lg">
              <Radio className="mr-1 inline h-3.5 w-3.5" />
              DATA
            </div>
          </div>
          <Device label="UDP Receiver" icon="server" />
        </div>
        <p className="mt-4 text-sm text-slate-300">
          UDP skips the handshake. That can reduce delay, but it does not provide TCP-style connection setup.
        </p>
      </div>
    </div>
  );
}
