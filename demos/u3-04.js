/* Demo: Unit 3 Lesson 4, Function Notation. The key learning: f(x) names the output for input x; evaluate (input → output)
   and solve (output → input); f(a) = b is the point (a, b). Context: a ride app, F(d) = 2d + 6 riyals for d km. */
SFA_DEMO({
  id: 'u3-04', unit: 3, lesson: 4, title: 'Function Notation',
  big: 'F(3) = 12 means: put in 3, get out 12. It is the point (3, 12). Evaluate: you know the input. Solve: you know the output.',
  scenes: [
    { say: ['Today: function notation. It looks strange at first, but it is just a short way to say input and output.', 'Here is a ride app in Riyadh. The fare is 2 riyals for every kilometre, plus 6 riyals to start.'],
      show: [{ t: 'h', text: 'Function notation', sub: 'A short way to write input → output' }, { t: 'p', text: 'Ride app: *2 riyals per km* + *6 riyals* to start.' }] },
    { say: [['We write the fare rule as *F(d) = 2d + 6*.', 'We write the fare rule as F of d equals 2 d plus 6.'],
        ['*F* is the name of the function. *d*, inside the brackets, is the input: the kilometres.', 'F is the name of the function. d, inside the brackets, is the input: the kilometres.'],
        ['And *F(d)* is the output: the fare. Read it "F of d". It does NOT mean F times d.', 'And F of d is the output: the fare. Read it F of d. It does not mean F times d.']],
      show: [{ t: 'big', text: 'F(d) = 2d + 6' }, { t: 'cols', items: [{ h: 'F', p: 'the name of the function' }, { h: 'd', p: 'the input (km)' }, { h: 'F(d)', p: 'the output (riyals)' }] }] },
    { say: [['Let\'s *evaluate F(5)*: the fare for a 5 km ride.', 'Let\'s evaluate F of 5: the fare for a 5 kilometre ride.'],
        ['First move: put 5 in place of d, in brackets.', 'First move: put 5 in place of d, in brackets.'],
        ['Next: multiply. 2 times 5 is 10.', 'Next: multiply. 2 times 5 is 10.'],
        ['Then add 6. F(5) = 16.', 'Then add 6. F of 5 equals 16.'],
        ['So a 5 km ride costs 16 riyals. As a point on the graph, that is (5, 16).', 'So a 5 kilometre ride costs 16 riyals. As a point on the graph, that is 5 comma 16.']],
      show: [{ t: 'moves', start: 'F(5)', rows: [['Put 5 in place of d', 'F(5) = 2(5) + 6'], ['Multiply: 2 × 5', 'F(5) = 10 + 6'], ['Add 6', 'F(5) = 16'], ['Say it in the story', '5 km costs 16 riyals → point (5, 16)']] }] },
    { say: [['A table shows the same thing. Each input has exactly one output.', 'A table shows the same thing. Each input has exactly one output.'],
        ['To find F(3), find 3 in the top row and read the output under it: 12.', 'To find F of 3, find 3 in the top row and read the output under it: 12.'],
        ['On the graph, F(3) = 12 is the point (3, 12). Go across to 3, then up to the line.', 'On the graph, F of 3 equals 12 is the point 3 comma 12. Go across to 3, then up to the line.']],
      show: [{ t: 'table', head: ['d (km)', '0', '1', '2', '3', '4'], rows: [['F(d)', 6, 8, 10, 12, 14]], hl: [[-1, 4], [0, 4]] },
        { t: 'graph', range: [0, 16], x: 'd', y: 'F', items: [{ line: [2, 6], lab: 'F' }, { pt: [3, 12, '(3, 12)'] }], side: 'Across to *d = 3*, up to the line: *F(3) = 12*.' }] },
    { say: [['Now turn it around. A ride cost 22 riyals. How far was it?', 'Now turn it around. A ride cost 22 riyals. How far was it?'],
        ['This time we know the output. So we write F(d) = 22 and solve for d.', 'This time we know the output. So we write F of d equals 22 and solve for d.'],
        ['Subtract 6 from both sides: 2d = 16.', 'Subtract 6 from both sides: 2 d equals 16.'],
        ['Divide both sides by 2: d = 8. The ride was 8 km.', 'Divide both sides by 2: d equals 8. The ride was 8 kilometres.']],
      show: [{ t: 'moves', start: '2d + 6 = 22', rows: [['Subtract 6 from both sides', '2d = 16'], ['Divide both sides by 2', 'd = 8'], ['Check: F(8) = 2(8) + 6', '= 22 ✓']] }] },
    { say: [['Here is the difference. Evaluate: you know the input, so put it in and work out the output.', 'Here is the difference. Evaluate: you know the input, so put it in and work out the output.'],
        ['Solve: you know the output, so set the rule equal to it and find the input.', 'Solve: you know the output, so set the rule equal to it and find the input.']],
      show: [{ t: 'cols', items: [{ h: 'Evaluate F(5)', p: 'Input known → find the output.\nF(5) = 16' }, { h: 'Solve F(d) = 22', p: 'Output known → find the input.\nd = 8' }] }] },
    { say: [['Your turn. Pause and try it. Use the same rule: find F(10), and then solve F(d) = 30.', 'Your turn. Pause and try it. Use the same rule: find F of 10, and then solve F of d equals 30.']], pause: true,
      show: [{ t: 'check', q: 'F(d) = 2d + 6. Find *F(10)*. Then solve *F(d) = 30*.', a: 'F(10) = 2(10) + 6 = 26 riyals. F(d) = 30: 2d + 6 = 30 → 2d = 24 → d = 12 km.' }] },
    { say: [['Remember: F of 3 equals 12 means put in 3, get out 12. It is the point 3 comma 12.', 'Remember: F of 3 equals 12 means put in 3, get out 12. It is the point 3 comma 12.']],
      show: [{ t: 'big', text: '*F(3) = 12*: input 3, output 12, point (3, 12).' }] }
  ]
});
