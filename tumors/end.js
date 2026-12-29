// The practice at the end of each tumour lesson: only past-exam questions that were taught by that point. Loaded by the unit and by the course.
// Built from the bank by chapter. MOVE: answered by another lesson. FREE: not taught in a lesson, or a near copy of another question, so only in the free practice.
if(self.BANK){const N=['what','names','anaplasia','dysplasia','spread','onco','tsg','hallmarks','causes','grade','lab'],
 MOVE={'9f3c600c':'spread','b322c095':'spread','b3aeed94':'spread','314e6ead':'hallmarks','5052139e':'dysplasia','44aa490d':'lab'},
 FREE=new Set('8c48ded0 bf9dbddf c8fb8557 51253059 19deb2fd 9a4ad145 359022f0 e1bf249b 27a89ff7 0318dc5e 319eb428 02b1cd34 cb7a1682 d004c4b4'.split(' '));
 self.END=Object.fromEntries(N.map(n=>[n,[]]));BANK.forEach(b=>{if(!FREE.has(b.i))END[MOVE[b.i]||N[b.c-1]].push(b.i)})}
