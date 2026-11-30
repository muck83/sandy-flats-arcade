/* The spoken guide to family.html, read by sfa-guide.js in the teacher's recorded voice (tools/voice-demos.js family).
   Each line is [the part of the page to highlight, what to say]. Written for listening: plain words, short sentences,
   numbers in words. After an edit, run: NODE_USE_ENV_PROXY=1 node tools/voice-demos.js family */
SFA_GUIDE({
  id: 'family',
  lines: [
    ['header.top', 'Welcome. This is the Grade 8 math learning pathway, for Units 3 and 4.'],
    ['header.top .lede', 'It has all the teaching from every lesson, in the same order as class. Your child can learn or catch up at home, one lesson at a time. And you can see what has been done.'],
    ['#who', 'To see your child\'s progress, type their student code in this box. It is the six-character code your child uses to sign in to Sandy Flats. Then press Show progress.'],
    ['.steps3', 'Each lesson has three steps.'],
    ['.steps3 .step:nth-child(1)', 'First, watch the video. It is a short demo, about four minutes long, that teaches the key idea step by step. It reads aloud, with captions. At the end, your child pauses to try a question.'],
    ['.steps3 .step:nth-child(2)', 'Second, the notes and the investigation. Your child fills in the notes, in about five minutes. Then they work through the investigation, in about twenty-five minutes. They can print the pages, or work on paper from the screen.'],
    ['.steps3 .step:nth-child(3)', 'Third, the homework game. It has five short levels, about twenty minutes in all. Each level walks through the math one move at a time. Getting it right the first time earns stars.'],
    ['.legend', 'Below that is the list of lessons. A tick means done. A half circle means started. An empty circle means not yet. Tap any step to open it.'],
    ['.legend', 'Each lesson also has completed notes, with a green book. This is the filled-in notes page, so your child can check their work.'],
    ['.help', 'Here is how you can help.'],
    ['.help .card:nth-child(1)', 'Check the ticks each week. Open this page with your child. Each lesson should end with three green ticks: the video, the notes and the homework.'],
    ['.help .card:nth-child(2)', 'Talk about it at dinner. Each lesson has three questions you can ask: one about the basics, one about using it, and one about explaining why. Each question tells you what a good answer sounds like.'],
    ['.help .card:nth-child(3)', 'Ask for the big idea. After the video, ask: what was the one idea today? Each video ends with it on the screen. Explaining it out loud helps it stick.'],
    ['.help .card:nth-child(4)', 'Check the notes together. The notes are done on paper. Ask to see them. Then open the completed notes for that lesson, and compare. Every blank should be filled in, and the steps should be shown.'],
    ['.help .card:nth-child(5)', 'Being stuck is normal. Your child can watch the video again, use the hints in the investigation, or replay a homework level. Then they can ask the teacher, in class or on Toddle.'],
    ['main footer', 'One last thing. Progress shows when your child signs in to Sandy Flats on their own device. With their student code, you can see it on any device. Please keep the code private, because it is also their sign-in.'],
    ['main footer', 'Thank you for helping your child learn.']
  ]
});
