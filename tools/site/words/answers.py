NOW, JAN, OFF, LATER = "Answered", "Due in January", "Before any office material", "Later in 2027"
QA = [
 ("What it is", [
  (1, "What is Eglur?", "The AI platform for political offices. Today it searches the official record, remembers what a Member has asked and been told, drafts from both, and checks each sentence against its source. It uses LLMs to read and write. It can’t send, publish or change anything outside itself.", NOW),
  (2, "Who is responsible?", "We are, for the whole service. Every company that handles information for us is named on our Trust page, with what it does and where.", NOW),
  (3, "Will you tell us if the model changes?", "Yes. Our rule is drafted but not final. It will say when offices are told about a new model, what was tested first and how to object.", JAN)]),
 ("What happens to information", [
  (4, "Is our work used to train models?", "No. Nothing Eglur sends is used to train an LLM, by us or by the company that runs it.", NOW),
  (5, "Where is information kept?", "In London, encrypted. The LLMs run in the United States. What somebody types goes to them, with the public text needed to answer it, so nothing confidential should go into Eglur yet.", NOW),
  (6, "Does anything leave the UK?", "Yes. Requests, saved drafts and public text go to the LLMs, and work email addresses to the company that sends sign-in emails, both in the United States. Before any office material goes in, a lawyer will check the terms. We are also looking at running the LLMs in London.", OFF),
  (7, "How long do you keep things?", "The time limits are drafted and waiting for a lawyer. The company that runs the model normally deletes what we send within 30 days.", OFF)]),
 ("Keeping it safe", [
  (8, "How is it protected?", "We hold Cyber Essentials, awarded on 22 December 2026, and every request to a model is logged before it is sent. An independent security test comes next.", OFF),
  (9, "What if something goes wrong?", "Our incident plan isn’t finished. It will say how quickly offices are told, what they are told and who puts it right.", JAN),
  (10, "What if a part stops working?", "The database is backed up every day. We haven’t yet tested a full restore.", JAN)]),
 ("How well it works", [
  (11, "How accurate is it?", "We test Eglur on real questions from political offices. We’ll publish the results here, wrong answers included.", JAN),
  (12, "Does it work in Welsh?", "Eglur reads what Members say in Welsh. It writes in English only, until a Welsh-speaking reviewer has tested its Welsh separately.", LATER),
  (13, "Can everyone use it?", "This website is checked against WCAG 2.2 AA. Eglur itself hasn’t had an independent accessibility check.", LATER),
  (14, "Can we see why it wrote that?", "Yes. Every fact links to its source, and anything without one is marked. A person replies to anyone unhappy with an answer.", NOW)]),
 ("Checking us, and leaving", [
  (15, "Can we take our work with us?", "Drafts copy straight into Word or an email today. A full export will be ready before any office material goes in.", OFF),
  (16, "What happens if we leave?", "The office gets a copy of everything, then we delete it. That promise goes into the agreement once a lawyer has checked it.", OFF),
  (17, "What does it cost the environment?", "We don’t have a figure we trust yet. We use smaller models for the simpler steps, and we’ll publish what our suppliers can tell us.", LATER),
  (18, "Can we check it ourselves?", "Yes, with any questions, now. The right to see our test reports will be in the agreement.", OFF),
  (19, "What can’t be answered yet?", "Every question on this page with an empty dot beside it. Each says when the answer is due.", NOW)]),
]
FLAT = [q for _, g in QA for q in g]
YES = sum(1 for q in FLAT if q[3] == NOW)
assert len(FLAT) == 19
