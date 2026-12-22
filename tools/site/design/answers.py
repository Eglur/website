NOW, JAN, OFF, LATER = "Answered", "Due in January", "Before any office material", "Later in 2027"
QA = [
 ("What it is", [
  (1, "What is Eglur?", "The institution we’re building behind every elected office. Today it searches the official record, drafts from it, and checks each sentence against its source. The language models it uses are Anthropic’s Claude. It can’t send, publish or change anything outside itself.", NOW),
  (2, "Who is responsible?", "We are, for the whole service. Every company that handles information for us is named on our Trust page, with what it does and where.", NOW),
  (3, "Will you tell us if the model changes?", "Our rule isn’t written down yet. It will say when we tell you about a new model, what we tested first and how you can object.", JAN)]),
 ("Your information", [
  (4, "Is our work used to train models?", "No. Nothing Eglur sends is used to train a language model, by us or by the company that runs it.", NOW),
  (5, "Where is information kept?", "In London, encrypted. The language models run in the United States, so only public information goes to them.", NOW),
  (6, "Does anything leave the UK?", "Public information does, to reach the language model. Before any office material goes in, a lawyer will check the terms. We are also looking at running the model in London.", OFF),
  (7, "How long do you keep things?", "The time limits are drafted and waiting for a lawyer. The company that runs the model normally deletes what we send within 30 days.", OFF)]),
 ("Keeping it safe", [
  (8, "How is it protected?", "We hold Cyber Essentials, awarded on 22 December 2026, and every request to a model is logged before it is sent. An independent security test comes next.", OFF),
  (9, "What if something goes wrong?", "Our incident plan isn’t finished. It will say how quickly we tell you, what we tell you and who puts it right.", JAN),
  (10, "What if a part stops working?", "The database is backed up every day. We haven’t yet tested a full restore, so this stop stays hollow until we have.", JAN)]),
 ("How well it works", [
  (11, "How accurate is it?", "We test Eglur on real questions from political offices. We’ll publish the results here, wrong answers included.", JAN),
  (12, "Does it work in Welsh?", "Eglur reads what Members say in Welsh. It writes in English only, until a Welsh-speaking reviewer has tested its Welsh separately.", LATER),
  (13, "Can everyone use it?", "This website is checked against WCAG 2.2 AA. Eglur itself hasn’t had an independent accessibility check.", LATER),
  (14, "Can we see why it wrote that?", "Yes. Every fact links to its source, and anything without one is marked. If you’re unhappy with an answer, a person replies.", NOW)]),
 ("Your freedom to check, and to leave", [
  (15, "Can we take our work with us?", "Drafts copy straight into Word or an email today. A full export will be ready before any office material goes in.", OFF),
  (16, "What happens if we leave?", "You’ll get a copy of everything, then we delete it. That promise goes into the agreement once a lawyer has checked it.", OFF),
  (17, "What does it cost the environment?", "We don’t have a figure we trust yet. We use smaller models for the simpler steps, and we’ll publish what our suppliers can tell us.", LATER),
  (18, "Can we check you ourselves?", "Yes, with your own questions, now. Your right to see our test reports will be in the agreement.", OFF),
  (19, "What can’t you answer yet?", "Every hollow stop on this page. We fill one only when there is evidence behind it.", NOW)]),
]
FLAT = [q for _, g in QA for q in g]
YES = sum(1 for q in FLAT if q[3] == NOW)
assert len(FLAT) == 19
