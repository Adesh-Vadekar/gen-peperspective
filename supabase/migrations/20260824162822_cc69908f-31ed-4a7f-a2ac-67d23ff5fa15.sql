insert into public.categories (name, slug, description) values
 ('Society','society','How we live together: culture, politics, community.'),
 ('Technology','technology','AI, the internet, and the tools shaping us.'),
 ('Mind','mind','Psychology, consciousness, identity and personality.'),
 ('Work','work','Careers, economics, ambition and meaning.'),
 ('Science','science','Discovery, evidence and the frontiers of knowledge.'),
 ('Philosophy','philosophy','Ethics, meaning and the big questions.')
on conflict (slug) do nothing;

insert into public.topics (title, slug, description, status, featured, category_id, publish_at, view_count)
select v.title, v.slug, v.description, 'published', v.featured, c.id, now(), v.views
from (values
 ('Should AI make decisions about people?','ai-decisions-about-people','Hiring, lending, policing, medicine. Where should algorithms have authority, and where should humans keep the final word?', true, 'technology', 412),
 ('Is remote work better for people or for companies?','remote-work-better','Flexibility, loneliness, productivity, control. Who really benefits when the office disappears?', true, 'work', 306),
 ('Does personality actually change over a lifetime?','does-personality-change','Are we shaped once and stable forever, or continuously rewritten by circumstance?', true, 'mind', 275),
 ('Is social media making us more or less connected?','social-media-connection','More contact than ever, and more reported loneliness than ever. Both cannot be accidents.', false, 'society', 511),
 ('Should we trust science we cannot personally verify?','trusting-science','Almost all knowledge is second-hand. What makes trust reasonable rather than blind?', false, 'science', 188),
 ('Is a meaningful life the same as a happy life?','meaning-vs-happiness','Some of the most meaningful things people do make them measurably less comfortable.', false, 'philosophy', 233)
) as v(title, slug, description, featured, cat, views)
join public.categories c on c.slug = v.cat
on conflict (slug) do nothing;

insert into public.perspectives (topic_id, title, description, content, status, display_order, sources)
select t.id, v.title, v.description, v.content, 'published', v.ord, v.sources
from (values
 ('ai-decisions-about-people','The efficiency case','Algorithms are consistent where humans are moody, tired and biased.','Human decision-makers are inconsistent in ways we rarely measure: judges rule differently before lunch, interviewers favour people who remind them of themselves. A well-audited model applies the same rule to everyone and can be inspected, corrected and versioned. From this view, refusing automation is not caution - it is choosing invisible bias over visible bias.',1, array['Kahneman, "Noise" (2021)']),
 ('ai-decisions-about-people','The accountability case','A decision no human can explain is a decision no one can answer for.','When a system denies someone a loan or flags them to police, the person affected deserves a reason and a route to appeal. Models trained on historic data inherit historic injustice and launder it as objectivity. From this view the question is not accuracy but authority: some decisions must be made by someone who can be held responsible.',2, array['EU AI Act, high-risk provisions']),
 ('ai-decisions-about-people','The hybrid case','Machines should narrow the options; humans should choose.','Most real systems are neither fully human nor fully automated. Used well, models surface patterns and reduce workload while a trained person retains the final call and the duty to explain it. The risk is rubber-stamping: humans nominally in the loop but practically deferring to the score.',3, array[]::text[]),
 ('remote-work-better','Autonomy won','Remote work handed people back their time.','Commutes vanished, caregivers stayed in careers, and talent stopped being geographically rationed. For many workers the gain is not comfort but agency: control over when and where deep work happens.',1, array[]::text[]),
 ('remote-work-better','Something was lost','Culture, mentorship and trust are built in unplanned moments.','Juniors learn by overhearing. Trust accumulates in hallway detours. Remote-first organisations often trade slow social capital for fast individual output, and only notice the loss years later when nobody knows anyone.',2, array[]::text[]),
 ('remote-work-better','It was never about location','Bad management is just easier to see from home.','Surveillance software, meeting sprawl and unclear ownership existed before remote work. Distance exposes them. From this view the debate over offices distracts from the real variable: whether work is designed around outcomes or attendance.',3, array[]::text[]),
 ('does-personality-change','Traits are stable','Measured over decades, the pattern holds.','Longitudinal studies find substantial rank-order stability in traits like conscientiousness and extraversion. People change, but mostly they change together and gradually, keeping their relative position.',1, array['Roberts & Mroczek, trait change research']),
 ('does-personality-change','Situations rewrite us','Change the environment and the person follows.','Personality expressed at work, at home and in crisis can look like three different people. From this view traits are less like bones and more like habits: durable, but reshaped by what a life keeps demanding.',2, array[]::text[]),
 ('does-personality-change','Change is deliberate','People shift when they want to, and practise.','Intervention studies show measurable trait movement when someone pursues it intentionally over months. Personality then becomes partly a skill question rather than a fixed inheritance.',3, array[]::text[]),
 ('social-media-connection','A genuine expansion','It connects people who had no one nearby.','For isolated, disabled, queer, migrant and niche-interest people, online communities are not a substitute for connection - they are the connection. Judging the technology by an average hides the people it rescued.',1, array[]::text[]),
 ('social-media-connection','Optimised for attention, not intimacy','Engagement metrics reward conflict and comparison.','Feeds are ranked to keep you scrolling, and outrage plus envy scroll well. The result is more exposure to people and less closeness with them.',2, array[]::text[]),
 ('social-media-connection','It depends on how you use it','Passive consumption harms; active conversation helps.','Research repeatedly separates lurking and comparing from messaging and creating. From this view the platform is neutral-ish and the behaviour carries the effect.',3, array[]::text[]),
 ('trusting-science','Trust the process','Peer review and replication are not perfect, but they are accountable.','No one verifies everything personally. Rational trust rests on institutions that publish methods, invite challenge and correct themselves over time - a track record, not a promise.',1, array[]::text[]),
 ('trusting-science','Trust but audit','Incentives distort findings, so scepticism is part of science.','Publication bias, funding pressure and replication failures are documented from inside science. Healthy trust is conditional: strongest where evidence is replicated and pre-registered.',2, array['Ioannidis (2005)']),
 ('meaning-vs-happiness','They are the same thing','A life that feels good over time is a good life.','Meaning without any satisfaction tends to collapse. From this view meaning is simply happiness measured on a longer timescale.',1, array[]::text[]),
 ('meaning-vs-happiness','Meaning costs comfort','Parenting, activism and craft all make people less comfortable and more fulfilled.','Studies find meaning correlates with stress, sacrifice and effort as much as with pleasure. From this view choosing meaning is choosing a harder life on purpose.',2, array['Baumeister et al., meaning vs happiness']),
 ('meaning-vs-happiness','The question is badly framed','Neither is a goal you can aim at directly.','Both meaning and happiness appear as by-products of engagement with people and work. Pursued head-on, they recede.',3, array[]::text[])
) as v(topic_slug, title, description, content, ord, sources)
join public.topics t on t.slug = v.topic_slug;