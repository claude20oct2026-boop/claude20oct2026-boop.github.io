# Lesson 5: what is left to check

Written on 1 January 2027. The slides are in `site/index.html`.

## First of all

- [ ] **The n8n trial ends around 3 January.** Without a paid month, nothing in this lesson runs in class
- [ ] **Twilio: can a trial account answer freely?** Twilio's own pages disagree. One says a trial account can only send ready-made messages. Open an account, do slides 25 to 31 and see if the assistant answers
- [ ] **100 messages.** A trial account includes only 100 WhatsApp messages. That runs out fast with a full class, so the class demo probably needs a paid Twilio account

## Try once, from start to end (none of this was tried in n8n or Twilio yet)

- [ ] Slides 14 to 16: the Telegram bot, now built on the plain chat assistant from last lesson (no document, no complaints table)
- [ ] Slides 19 and 20: the morning reminder (was not tried in lesson 4 either)
- [ ] Slides 25 and 26: join the Sandbox, and connect Twilio to n8n
- [ ] Slides 28 to 31: the WhatsApp assistant
  - [ ] It answers a price question
  - [ ] It adds one lead to the board, with the right phone, and not two
- [ ] Slides 35 and 36: fill in the form, and get a WhatsApp message
- [ ] Slides 38 and 39: send an email, and get the answer on WhatsApp
- [ ] Slide 23 (WhatsApp through Meta) is only to read. The steps come from the n8n and Meta guides

## The cloud demo with Vercel (only you, not tried yet)

- [ ] Slide 42: the GitHub project, Vercel and Claude are connected before class. Choose Public
- [ ] Slide 43: in Claude Desktop, choose Cloud and the project. Check the exact place of the button
- [ ] Slide 43: close the laptop and see that the work goes on, on your phone
- [ ] Slide 44: the preview link opens in the browser you project from. Sign in to Vercel there first
- [ ] Slide 44: after Merge, the real site opens on a phone that is not signed in
- [ ] Do the whole round once before class, and keep the link as a backup

## The AWS and DigitalOcean demos (only you, not tried yet)

- [ ] Your AWS account is open and working, and you know how much credit is left
- [ ] Slide 47: install AWS CLI, then `aws login`. It needs version 2.32 or newer
- [ ] Slide 48: in Claude Code, choose Manual, and see that it explains a command before running it
- [ ] Slide 49: put the site on AWS once before class, and keep that link as a backup
- [ ] Slide 50: open a model in Bedrock a day before. It is not clear that the free credit covers Claude models there. If not, show an Amazon model
- [ ] Slides 52 and 53: set up n8n on DigitalOcean once before class. The sslip.io address and its https are the part most likely to get stuck
- [ ] Load one file from `n8n-backup` into that new n8n. This also tests the backup
- [ ] After class: delete the site, the server and the DigitalOcean key. A server that is only turned off still costs money

## On the day

- [ ] Write the Sandbox join code in the box on slide 32. It is saved in that browser only
- [ ] Everyone joins again if more than 3 days passed
- [ ] The Sandbox sends one message every 3 seconds, so let the class write in groups
- [ ] Short on time? Skip chapters 4, 10 and 13
- [ ] At the end, press Unpublish on the WhatsApp assistant
