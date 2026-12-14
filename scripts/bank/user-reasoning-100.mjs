// Exact 100 User-Provided Crisp Reasoning Skills Questions (Q1-Q100) + 125 Crisp Direct Client Service Scenarios
// Options are deterministically shuffled across A/B/C/D (~25% each) so students cannot game a single answer letter!
import { buildShuffledMcq } from './utils.mjs';

// Format: [prompt, correctIdx (0-3), [optA, optB, optC, optD], explanation, subSkill]
const USER_REASONING_100 = [
  ['Rule: Visitors need a badge AND an appointment to enter, unless escorted by staff. Sara has a badge, no appointment, and is escorted by staff. Can she enter?', 1, ['No, she needs an appointment', 'Yes, escort exception applies', 'No, badge is not enough', 'Yes, badge is enough'], 'The escort exception cancels the appointment rule.', 'Rule Exceptions & Conditions'],
  ['All supervisors must attend Monday meeting. Tom is a supervisor. What is true?', 1, ['Tom may skip', 'Tom must attend', 'Tom is not supervisor', 'Meeting is optional'], 'Tom belongs to the group that must attend, so the rule applies to him.', 'Deductive Logic'],
  ['Rule: Packages over 5kg are weighed twice. Package A is 7kg. How many times is it weighed?', 1, ['Once', 'Twice', 'Not weighed', 'Three times'], '7kg is over 5kg, so the double-weigh rule applies.', 'Threshold Rules'],
  ['If A is before B and B is before C, who is last?', 2, ['A', 'B', 'C', 'Cannot tell'], 'The order is A, then B, then C, so C is last.', 'Sequential Ordering'],
  ['Rule: If form is complete, file it. If incomplete, return it. Lisa’s form is missing a phone number. What should you do?', 1, ['File it', 'Return it', 'Ignore it', 'Fill phone number yourself'], 'Missing information means incomplete, so return it.', 'Procedural Rules'],
  ['Office opens at 8:00 am. Staff must arrive 30 minutes early. What time must staff arrive?', 1, ['8:30 am', '7:30 am', '8:00 am', '7:00 am'], '30 minutes before 8:00 am is 7:30 am.', 'Time & Scheduling'],
  ['All files in Cabinet 1 are closed. File 12 is in Cabinet 1. What is true?', 1, ['File 12 is open', 'File 12 is closed', 'File 12 is lost', 'File 12 is in Cabinet 2'], 'File 12 is in the group where all files are closed.', 'Deductive Logic'],
  ['Rule: Only staff with a key can open Room 4. John has no key. Can he open Room 4?', 1, ['Yes, if he knocks', 'No', 'Yes, if someone is inside', 'Yes, for 5 minutes'], 'No key means no access under this rule.', 'Access Control Rules'],
  ['If it rains, the outdoor training is cancelled. It is raining. What happens?', 1, ['Training continues', 'Training is cancelled', 'Training moves inside', 'Cannot tell'], 'The condition (rain) is met, so the result (cancel) happens.', 'Conditional Logic'],
  ['Rule: Employees can take leave after 6 months. Ali joined 4 months ago. Can he take leave?', 1, ['Yes', 'No, not yet 6 months', 'Yes, if manager agrees', 'No, never'], 'Ali has only 4 months; he needs 2 more months to qualify.', 'Threshold Rules'],
  ['All red folders are urgent. Folder X is red. What is true?', 1, ['Folder X is not urgent', 'Folder X is urgent', 'Folder X is blue', 'Folder X is empty'], 'Red folders are urgent, and Folder X is red.', 'Deductive Logic'],
  ['Rule: No phones in exam room, unless phone is off and in bag. Priya’s phone is on in her pocket. Is she following the rule?', 1, ['Yes', 'No', 'Yes, if silent', 'Yes, if in pocket'], 'The phone must be BOTH off AND in bag. Hers is neither.', 'Dual-Condition Rules'],
  ['Ben is taller than Sam. Sam is taller than Leo. Who is shortest?', 2, ['Ben', 'Sam', 'Leo', 'All same'], 'Order is Ben > Sam > Leo, so Leo is shortest.', 'Comparative Ordering'],
  ['Rule: Clients with appointment are served first. Client A has an appointment, Client B does not. Who is served first?', 1, ['Client B', 'Client A', 'Whoever is louder', 'Both together'], 'Appointment gives priority under the rule.', 'Priority Rules'],
  ['If all cars in Lot B need a permit, and your car has no permit, can you park in Lot B?', 1, ['Yes', 'No', 'Yes for 10 mins', 'Yes if you pay'], 'No permit means no parking in Lot B.', 'Access Control Rules'],
  ['Rule: If temperature is over 30°C, give an extra water break. It is 32°C. What should you do?', 1, ['No break', 'Give extra water break', 'Cancel work', 'Wait till 35°C'], '32°C is over 30°C, so the rule is triggered.', 'Threshold Rules'],
  ['A train leaves at 9:00 am and takes 2 hours. When does it arrive?', 1, ['10:00 am', '11:00 am', '12:00 pm', '9:30 am'], '9:00 am + 2 hours = 11:00 am.', 'Time & Scheduling'],
  ['Rule: Reports must be submitted by Friday. Today is Thursday. Is the report late?', 1, ['Yes', 'No, still 1 day left', 'Yes, if not done', 'Cannot tell'], 'Deadline is Friday; Thursday is still before the deadline.', 'Time & Scheduling'],
  ['All managers wear blue badges. Sara wears a blue badge. Is Sara definitely a manager?', 1, ['Yes, definitely', 'Not necessarily, others could wear blue', 'No, she is staff', 'Yes, blue means manager only'], 'The rule says all managers wear blue, not that ONLY managers wear blue. Others could also wear blue.', 'Reverse-Logic Fallacy'],
  ['Rule: If you are late 3 times, you get a warning. John was late twice. Does he get a warning?', 1, ['Yes', 'No, only 2 times', 'Yes, almost 3', 'No, warnings are for 2 times'], 'Warning needs 3 lates. John has only 2.', 'Threshold Rules'],
  ['File A is heavier than File B. File B is heavier than File C. Which is heaviest?', 2, ['File C', 'File B', 'File A', 'Cannot tell'], 'Order is A > B > C, so A is heaviest.', 'Comparative Ordering'],
  ['Rule: The door locks at 6:00 pm. It is 6:30 pm. Is the door locked?', 1, ['No', 'Yes', 'Only on weekdays', 'Only if someone locks it'], '6:30 pm is after the 6:00 pm locking time.', 'Time & Scheduling'],
  ['If all applicants must be 18+, and Maya is 17, can she apply?', 1, ['Yes', 'No', 'Yes with parent', 'Yes if turning 18 next month'], 'Maya is under 18, so she does not meet the requirement yet.', 'Threshold Rules'],
  ['Rule: Two forms of ID are needed. Ali has 1 form. Does he have enough?', 1, ['Yes', 'No, needs 1 more', 'Yes, if one is passport', 'No, needs 3'], 'He needs 2, he has 1, so he is short by 1.', 'Procedural Rules'],
  ['A meeting starts at 2:00 pm and lasts 45 minutes. When does it end?', 1, ['2:30 pm', '2:45 pm', '3:00 pm', '3:15 pm'], '2:00 pm + 45 minutes = 2:45 pm.', 'Time & Scheduling'],
  ['Rule: If client is under 18, a parent must sign. Client is 16, no parent present. What should you do?', 1, ['Let client sign', 'Wait for parent to sign', 'Sign for client', 'Skip signature'], 'Under 18 needs a parent signature, and no parent is present.', 'Procedural Rules'],
  ['All books on Shelf 3 are reference only. Book X is on Shelf 3. Can you take it home?', 1, ['Yes', 'No, reference only', 'Yes for 1 day', 'Yes if you ask'], 'Books on Shelf 3 cannot leave, and Book X is on Shelf 3.', 'Deductive Logic'],
  ['If X > Y and Y > Z, then X > Z. This statement is:', 1, ['False', 'True', 'Sometimes true', 'Cannot tell'], 'If X is bigger than Y and Y is bigger than Z, X must be bigger than Z.', 'Transitive Logic'],
  ['Rule: Staff must wear safety shoes in warehouse. John is wearing sneakers in the warehouse. Is he following the rule?', 1, ['Yes', 'No', 'Yes, if sneakers are new', 'Yes, if he is quick'], 'Sneakers are not safety shoes, so the rule is broken.', 'Compliance Rules'],
  ['A shift is 8 hours. You work 9:00 am to 5:00 pm with a 1-hour unpaid lunch. How many hours did you work?', 1, ['8 hours', '7 hours', '9 hours', '6 hours'], '9:00 am to 5:00 pm is 8 hours, minus 1 hour lunch = 7 hours worked.', 'Time & Scheduling'],
  ['Rule: If a document is marked CONFIDENTIAL, do not email it. A document is marked CONFIDENTIAL. Can you email it?', 1, ['Yes', 'No', 'Yes if encrypted', 'Yes to manager only'], 'The rule clearly states not to email confidential documents.', 'Compliance Rules'],
  ['Ana arrived before Ben. Ben arrived before Carl. Who arrived second?', 1, ['Ana', 'Ben', 'Carl', 'Cannot tell'], 'Order is Ana first, Ben second, Carl third.', 'Sequential Ordering'],
  ['Rule: All vehicles must stop at checkpoint. A vehicle did not stop. Did it follow the rule?', 1, ['Yes', 'No', 'Yes if empty road', 'Yes if in a hurry'], 'All vehicles must stop; this one did not.', 'Compliance Rules'],
  ['If today is Wednesday, what day is 3 days later?', 1, ['Friday', 'Saturday', 'Sunday', 'Thursday'], 'Thursday is 1, Friday is 2, Saturday is 3 days later.', 'Time & Scheduling'],
  ['Rule: You need 60% to pass. You scored 55%. Did you pass?', 1, ['Yes', 'No', 'Yes, close enough', 'No, need 70%'], '55% is below the 60% pass mark.', 'Threshold Rules'],
  ['All chairs in Room 2 are broken. Chair 5 is in Room 2. What is true?', 0, ['Chair 5 is broken', 'Chair 5 is fine', 'Chair 5 is new', 'Chair 5 is in Room 1'], 'All chairs in Room 2 are broken, and Chair 5 is there.', 'Deductive Logic'],
  ['Rule: If it is after 5:00 pm, use back entrance. It is 6:00 pm. Which entrance should you use?', 1, ['Front', 'Back', 'Either', 'Side'], '6:00 pm is after 5:00 pm, so use the back entrance.', 'Time & Scheduling'],
  ['Sara has 3 pens. She gives 1 to Tom. How many pens are left?', 0, ['2', '3', '4', '1'], '3 minus 1 = 2 pens left.', 'Practical Math'],
  ['Rule: Only members can use the gym. John is not a member. Can he use the gym?', 1, ['Yes', 'No', 'Yes as guest', 'Yes for 1 day'], 'Only members are allowed; John is not a member.', 'Access Control Rules'],
  ['If all cats are animals, and Milo is a cat, then Milo is:', 1, ['Not an animal', 'An animal', 'A dog', 'Cannot tell'], 'Milo is in the cat group, and all cats are animals.', 'Deductive Logic'],
  ['Rule: Report must be 2 pages. Your report is 1 page. Is it complete?', 1, ['Yes', 'No, needs 1 more page', 'Yes, if good content', 'No, needs 3 pages'], 'The report needs 2 pages; yours has only 1.', 'Procedural Rules'],
  ['A box has 10 files. You remove 4. How many files remain?', 0, ['6', '4', '10', '14'], '10 minus 4 = 6 files remain.', 'Practical Math'],
  ['Rule: If client has no ID, do not serve. Client has no ID. What should you do?', 1, ['Serve them', 'Do not serve, ask for ID', 'Serve but note it', 'Ask manager to serve'], 'No ID means no service until valid ID is shown.', 'Compliance Rules'],
  ['Monday is the first day. Tuesday is the second. What day number is Friday?', 2, ['3rd', '4th', '5th', '6th'], 'Mon 1, Tue 2, Wed 3, Thu 4, Fri 5.', 'Sequential Ordering'],
  ['Rule: All staff must sign in. Sara did not sign in. Did she follow the rule?', 1, ['Yes', 'No', 'Yes if she is manager', 'Yes if she forgot'], 'All staff must sign in; Sara did not, so she broke the rule.', 'Compliance Rules'],
  ['If 1 pen costs $2, how much do 5 pens cost?', 1, ['$7', '$10', '$8', '$12'], '5 pens × $2 = $10.', 'Practical Math'],
  ['Rule: If package is damaged, report it. Package is damaged. What should you do?', 1, ['Ignore it', 'Report it', 'Open it', 'Throw it'], 'A damaged package must be reported under the rule.', 'Procedural Rules'],
  ['All students in Class A passed. Sam is in Class A. Did Sam pass?', 1, ['No', 'Yes', 'Maybe', 'Cannot tell'], 'Everyone in Class A passed, and Sam is in Class A.', 'Deductive Logic'],
  ['Rule: No food in computer lab. John is eating in the lab. Is he breaking the rule?', 1, ['No', 'Yes', 'No if it is fruit', 'No if he is hungry'], 'No food means no food at all, even fruit.', 'Compliance Rules'],
  ['A clock shows 3:00. What time will it be in 90 minutes?', 1, ['4:00', '4:30', '5:00', '3:30'], '90 minutes = 1 hour 30 mins. 3:00 + 1:30 = 4:30.', 'Time & Scheduling'],
  ['Rule: If you finish early, help others. You finished early. What should you do?', 1, ['Go home', 'Help others', 'Wait', 'Take an extra break'], 'The rule says to help others when you finish early.', 'Procedural Rules'],
  ['Box A is bigger than Box B. Box B is bigger than Box C. Which box is smallest?', 2, ['Box A', 'Box B', 'Box C', 'All same'], 'Order is A > B > C, so C is smallest.', 'Comparative Ordering'],
  ['Rule: Visitors must leave by 5:00 pm. It is 5:30 pm. Should a visitor still be inside?', 1, ['Yes', 'No, should have left', 'Yes if talking', 'Yes if near exit'], '5:30 pm is past the 5:00 pm leave time.', 'Time & Scheduling'],
  ['If today is Friday, what day was yesterday?', 1, ['Saturday', 'Thursday', 'Wednesday', 'Monday'], 'The day before Friday is Thursday.', 'Time & Scheduling'],
  ['Rule: You need a ticket to enter. You have no ticket. Can you enter?', 1, ['Yes', 'No', 'Yes if you know someone', 'Yes if you pay later'], 'No ticket means no entry.', 'Access Control Rules'],
  ['All dogs bark. Bruno is a dog. Based strictly on this rule, does Bruno bark?', 1, ['No', 'Yes, according to the rule', 'Maybe', 'Cannot tell'], 'Follow the given rule in reasoning tests rather than outside exceptions. Bruno is a dog, so he barks here.', 'Premise-Only Logic'],
  ['Rule: If form has errors, correct and resubmit. The form has errors. What should you do?', 1, ['Submit as is', 'Correct and resubmit', 'Throw away', 'Ignore errors'], 'Errors must be fixed before resubmitting.', 'Procedural Rules'],
  ['A class has 20 students. 5 are absent. How many students are present?', 1, ['25', '15', '10', '5'], '20 total minus 5 absent = 15 present.', 'Practical Math'],
  ['Rule: Only 2 people are allowed in the room at once. 3 people are inside. Is the rule broken?', 1, ['No', 'Yes', 'No if they are staff', 'No if quick'], '3 is more than the strict limit of 2.', 'Threshold Rules'],
  ['If P is taller than Q, and Q is taller than R, who is tallest?', 0, ['P', 'Q', 'R', 'Cannot tell'], 'Order is P > Q > R, so P is tallest.', 'Comparative Ordering'],
  ['Rule: If you are sick, stay home. You are sick. What should you do?', 1, ['Come to work', 'Stay home', 'Come but wear mask only', 'Work from lobby'], 'The rule says sick means stay home.', 'Procedural Rules'],
  ['All employees in Dept X work weekends. Maria works in Dept X. Does she work weekends?', 1, ['No', 'Yes', 'Maybe', 'Only Sundays'], 'Maria is in Dept X, and everyone in Dept X works weekends.', 'Deductive Logic'],
  ['Rule: Payment must be made before delivery. No payment has been made. Should delivery happen?', 1, ['Yes', 'No, wait for payment', 'Yes, deliver first', 'Yes, if client promises'], 'Payment must come first, so delivery must wait.', 'Procedural Rules'],
  ['A train travels 60 km in 1 hour. How far does it travel in 3 hours at the same speed?', 2, ['60 km', '120 km', '180 km', '200 km'], '60 km × 3 hours = 180 km.', 'Practical Math'],
  ['Rule: If light is red, stop. The light is red. What should you do?', 1, ['Go', 'Stop', 'Go slow', 'Honk'], 'Red light means stop.', 'Compliance Rules'],
  ['Sara scored higher than Ali. Ali scored higher than Tom. Who scored lowest?', 2, ['Sara', 'Ali', 'Tom', 'Cannot tell'], 'Order is Sara > Ali > Tom, so Tom is lowest.', 'Comparative Ordering'],
  ['Rule: All laptops must be locked when not in use. Your laptop is unlocked while you are away. Are you following the rule?', 1, ['Yes', 'No', 'Yes if 2 mins', 'Yes if in office'], 'Leaving a laptop unlocked while away breaks the rule.', 'Compliance Rules'],
  ['If 1 box holds 12 files, how many files are in 2 boxes?', 1, ['12', '24', '36', '6'], '12 files × 2 boxes = 24 files.', 'Practical Math'],
  ['Rule: If you see a spill, clean it or report it. You see a spill. What should you do?', 1, ['Walk past', 'Clean or report it', 'Wait for cleaner', 'Ignore it'], 'You must either clean it or report it, not ignore it.', 'Procedural Rules'],
  ['All birds can fly, according to this test premise. A penguin is a bird in this test. Can a penguin fly in this test?', 1, ['No, real penguins cannot', 'Yes, according to given premise', 'Maybe', 'Cannot tell'], 'In reasoning tests, follow the given premise strictly, not outside real-world facts.', 'Premise-Only Logic'],
  ['Rule: Meeting is at 10:00 am. You must be 10 minutes early. What time should you arrive?', 1, ['10:10 am', '9:50 am', '10:00 am', '9:30 am'], '10 minutes before 10:00 am is 9:50 am.', 'Time & Scheduling'],
  ['A book costs $15. You pay with a $20 bill. How much change do you receive?', 1, ['$3', '$5', '$10', '$2'], '$20 minus $15 = $5 change.', 'Practical Math'],
  ['Rule: No entry without a helmet on site. A worker has no helmet. Can he enter the site?', 1, ['Yes', 'No', 'Yes if manager allows', 'Yes if quick'], 'No helmet means no entry under the safety rule.', 'Access Control Rules'],
  ['If A = 1, B = 2, C = 3, what number is D?', 1, ['3', '4', '5', '2'], 'Letters follow alphabet order; D is the 4th letter.', 'Pattern Logic'],
  ['Rule: If a client is waiting more than 15 minutes, apologize and update them. A client waited 20 minutes. What should you do?', 1, ['Ignore', 'Apologize and update', 'Tell them to wait more', 'Serve next client'], '20 minutes is more than 15 minutes, so apologize and update them.', 'Threshold Rules'],
  ['All winter jackets are in Closet A. Jacket X is in Closet A. Is Jacket X definitely a winter jacket?', 1, ['Yes, definitely', 'Not necessarily, other jackets could be there too', 'No', 'Yes, Closet A only has winter items'], 'All winter jackets are in Closet A, but Closet A could also hold other jackets. Reverse logic does not hold.', 'Reverse-Logic Fallacy'],
  ['Rule: If the fire alarm sounds, exit the building. The alarm sounds. What should you do?', 1, ['Stay', 'Exit building', 'Finish work', 'Call a friend'], 'Alarm means exit immediately for safety.', 'Compliance Rules'],
  ['You have 100 pages to print. You printed 40. How many pages are left?', 1, ['40', '60', '100', '140'], '100 minus 40 = 60 pages left.', 'Practical Math'],
  ['Rule: Only adults can sign a contract. A person is 15 years old. Can they sign?', 1, ['Yes', 'No', 'Yes with a pen', 'Yes if they want'], '15 is not an adult, so they cannot sign.', 'Access Control Rules'],
  ['If the first bus leaves at 8:00 am and buses leave every 30 minutes, when is the second bus?', 1, ['8:15 am', '8:30 am', '9:00 am', '8:45 am'], '8:00 am + 30 minutes = 8:30 am.', 'Time & Scheduling'],
  ['Rule: If a file is missing, search first, then report. A file is missing. What is the first step?', 1, ['Report immediately', 'Search first', 'Ignore', 'Create a new file'], 'The rule order is search first, then report.', 'Sequential Rules'],
  ['All tables in Room 1 are round. Table X is round. Is Table X definitely in Room 1?', 1, ['Yes', 'No, other rooms could have round tables', 'Yes, round means Room 1', 'Cannot tell, but definitely yes'], 'All tables in Room 1 are round, but round tables can exist in other rooms too.', 'Reverse-Logic Fallacy'],
  ['Rule: You must complete 3 tasks before lunch. You completed 2. Can you go to lunch?', 1, ['Yes', 'No, 1 task left', 'Yes, almost done', 'Yes, if hungry'], 'You need 3 tasks; you did 2, so 1 is still left.', 'Threshold Rules'],
  ['A phone battery is at 100%. You use 30%. How much battery is left?', 1, ['30%', '70%', '60%', '100%'], '100% minus 30% = 70% left.', 'Practical Math'],
  ['Rule: If a client is aggressive, do not argue—call a supervisor. A client is aggressive. What should you do?', 1, ['Argue back', 'Do not argue, call supervisor', 'Walk away and ignore', 'Shout louder'], 'Do not argue; follow procedure and call a supervisor.', 'Procedural Rules'],
  ['If 10 people are in line and 3 leave, how many remain?', 1, ['13', '7', '10', '3'], '10 minus 3 = 7 people remain.', 'Practical Math'],
  ['Rule: All new staff must complete orientation in their first week. John is new staff and started 2 days ago. Must he complete orientation this week?', 1, ['No', 'Yes, in first week', 'No, next month', 'Only if he wants'], 'John is new and in his first week, so he must complete orientation now.', 'Compliance Rules'],
  ['A meeting is 60 minutes long. It started at 1:00 pm. When does it end?', 1, ['1:30 pm', '2:00 pm', '2:30 pm', '1:00 pm'], '60 minutes = 1 hour. 1:00 pm + 1 hour = 2:00 pm.', 'Time & Scheduling'],
  ['Rule: If a document is unsigned, it is invalid. The document is unsigned. Is it valid?', 1, ['Yes', 'No, invalid', 'Yes if important', 'Maybe'], 'Unsigned means invalid under the rule.', 'Conditional Logic'],
  ['Sara is older than Tom. Tom is older than Ali. Who is youngest?', 2, ['Sara', 'Tom', 'Ali', 'Cannot tell'], 'Order is Sara > Tom > Ali, so Ali is youngest.', 'Comparative Ordering'],
  ['Rule: If you borrow equipment, return it the same day. You borrowed a radio. When must you return it?', 1, ['Next week', 'Same day', 'Tomorrow', 'Never'], 'Borrowed equipment must be returned the same day.', 'Compliance Rules'],
  ['A store is open from 9:00 am to 9:00 pm. How many hours is it open?', 1, ['10 hours', '12 hours', '11 hours', '9 hours'], '9:00 am to 9:00 pm is 12 hours.', 'Time & Scheduling'],
  ['Rule: Two signatures are needed on a cheque. A cheque has 1 signature. Is it complete?', 1, ['Yes', 'No, needs 1 more', 'Yes, if manager signed', 'No, needs 3'], 'It needs 2 signatures and has only 1, so 1 more is needed.', 'Threshold Rules'],
  ['If all red cars are fast, and your car is red, what can we conclude in this test?', 1, ['Your car is slow', 'Your car is fast', 'Your car is blue', 'Cannot tell'], 'Follow the premise given in the test: red cars are fast, and your car is red.', 'Premise-Only Logic'],
  ['Rule: If the system is down, use paper forms. The system is down. What should you use?', 1, ['Computer', 'Paper forms', 'Wait indefinitely', 'Go home'], 'System down means switch immediately to paper forms.', 'Procedural Rules'],
  ['You have 5 tasks. You finish all 5 tasks. How many tasks are left?', 1, ['5', '0', '1', '2'], '5 minus 5 = 0 tasks left.', 'Practical Math'],
  ['Rule: If a client does not have an appointment, they must wait. A client has no appointment. What should they do?', 1, ['Go in immediately', 'Wait', 'Leave', 'Skip the line'], 'No appointment means the client must wait.', 'Procedural Rules'],
  ['A is faster than B. B is faster than C. Who is slowest?', 2, ['A', 'B', 'C', 'Cannot tell'], 'Order is A > B > C in speed, so C is slowest.', 'Comparative Ordering'],
  ['Rule: If you find lost property, hand it to a supervisor. You find a wallet. What should you do?', 1, ['Keep it', 'Hand to supervisor', 'Leave it', 'Take the cash'], 'Lost property must go directly to a supervisor, never kept.', 'Compliance Rules'],
  ['Rule: To pass, you need 60% AND must complete all sections. You scored 80% but missed 1 section. Did you pass?', 1, ['Yes, score is high', 'No, must complete all sections', 'Yes, 80% is enough', 'No, need 90%'], 'Both conditions are required. A high score alone is not enough if a section is missed.', 'Dual-Condition Rules'],
];

export function generateUserReasoning100(startOrder, rng, tracker) {
  const results = [];
  for (let i = 0; i < USER_REASONING_100.length; i++) {
    const [prompt, correctIdx, opts, explanation, subSkill] = USER_REASONING_100[i];
    if (!tracker.add(prompt)) continue;

    const entries = opts.map((label, idx) => ({
      label,
      rationale:
        idx === correctIdx
          ? `Correct — ${explanation}`
          : `Incorrect — ${explanation}`,
      isCorrect: idx === correctIdx,
    }));

    const { options, correctAnswer, distractorRationales } = buildShuffledMcq(entries, rng);
    results.push({
      id: `q_cbsa_ur_${String(i + 1).padStart(3, '0')}`,
      examId: 'exam_cbsa_otee',
      sectionId: 'sec_cbsa_reasoning',
      questionType: 'mcq',
      competencyTag: 'Reasoning Skills',
      subSkillTag: subSkill,
      prompt,
      visualData: null,
      options,
      correctAnswer,
      explanation,
      distractorRationales,
      difficulty: subSkill.includes('Fallacy') || subSkill.includes('Dual') ? 3 : subSkill.includes('Premise') ? 2 : 1,
      targetSeconds: 30,
      sortOrder: startOrder + results.length,
    });
  }
  return results;
}

/**
 * 125 Crisp, Short, Direct Client Service Orientation Questions (matching Section 1's clean 1–2 line style!)
 */
const CRISP_CLIENT_SERVICE_CORES = [
  ['A client has waited 25 minutes and looks visibly frustrated. What should you do first?', 'Apologize politely for the delay and give a realistic update', 'Ignore them until their turn arrives', 'Tell them everyone else is waiting too', 'Ask them to come back tomorrow', 'Acknowledging a delay politely with a clear update calms frustration immediately.'],
  ['A traveller speaks limited English and looks confused by the declaration form. What is the best action?', 'Speak slowly in plain words and arrange language support if available', 'Repeat the same technical terms louder', 'Fill out and sign the form without asking them', 'Tell them to step aside until they find a friend', 'Plain language and approved translation ensure accurate, respectful service.'],
  ['A client accuses you loudly of treating them unfairly during a standard check. How should you respond?', 'Stay calm, speak respectfully, and explain that the check is routine', 'Argue back to defend your reputation', 'Cancel the check to stop the shouting', 'Stop speaking completely and stare silently', 'Calm, respectful explanation de-escalates conflict while upholding rules fairly.'],
  ['You realize you gave a client the wrong room number five minutes ago. What should you do?', 'Locate the client promptly, apologize, and direct them to the right room', 'Hope someone else notices and helps them', 'Blame the building signage if they return', 'Wait to see if they complain first', 'Owning and correcting your own mistake quickly protects client trust.'],
  ['An elderly visitor using a walker struggles to carry forms and luggage through the doorway. What should you do?', 'Offer polite assistance and ensure clear, accessible space at the counter', 'Wait behind the desk until they reach you', 'Skip their ID check so they can leave faster', 'Tell another waiting visitor to carry their bag', 'Proactive accessibility support combined with full compliance exemplifies client service.'],
  ['A client demands an exception to a mandatory ID rule because they are running late. What is the right response?', 'Politely explain the ID rule applies equally to everyone and outline valid alternatives', 'Approve the exception just this once to keep them happy', 'Tell them their poor planning is not your problem', 'Send them to a coworker without explaining anything', 'Fairness means applying statutory rules consistently while staying courteous and helpful.'],
  ['You are unsure about a specialized fee rule a client asks about. What should you do?', 'Be honest, verify the exact rule with a supervisor or manual, and give a clear answer', 'Guess an approximate figure so you sound confident', 'Tell them to search the government website later', 'Make up a temporary rule to finish faster', 'Accuracy matters more than speed—verifying ensures reliable, trustworthy advice.'],
  ['A colleague snaps rudely at a confused client next to your counter. What is the most constructive action?', 'Step in politely to assist the client and address the issue privately with your colleague later', 'Criticize your colleague loudly in front of the whole line', 'Join in so your team looks united', 'Ignore the client so you do not get involved', 'Protecting the client experience calmly while giving feedback privately upholds professionalism.'],
  ['A client brings a complaint about a mistake made by another department yesterday. How should you respond?', 'Listen attentively, apologize for the inconvenience, and help resolve or route the file smoothly', 'Tell them the other department always makes mistakes', 'Say it is not your department and close the window', 'Tell them to call back next week', 'Clients experience one organization; taking ownership without blaming colleagues builds confidence.'],
  ['Two clients arrive at the same counter: one has a booked appointment, one is a walk-in demanding immediate service. Policy prioritizes appointments. What should you do?', 'Politely explain the appointment policy, serve the booked client first, and give the walk-in an estimated wait time', 'Serve the walk-in first so they stop complaining', 'Tell the walk-in to leave the building', 'Refuse to serve either until both are quiet', 'Clear, polite enforcement of fair queue rules keeps service equitable.'],
  ['A client asks a confidential question about their application while five people stand close behind them. What should you do?', 'Invite the client to a private counter or lower your voice to protect their personal details', 'Read their personal details aloud clearly for accuracy', 'Tell them you cannot discuss applications in person', 'Ask the people behind them to cover their ears', 'Safeguarding personal privacy is a core pillar of respectful public service.'],
  ['You promised to call a client back by 3:00 pm, but at 2:45 pm you still do not have the final answer. What should you do?', 'Call before 3:00 pm to update them honestly and confirm a new follow-up time', 'Wait until tomorrow when you have the final answer', 'Send no update since nothing changed', 'Ask someone else to answer if they call in', 'Keeping communication commitments—even with an interim update—builds high reliability.'],
  ['A parent with a crying toddler drops their paperwork across the lobby floor. What is the best action?', 'Help gather their papers calmly and reassure them there is no rush', 'Remind them to control their child in a public office', 'Call the next person in line immediately', 'Watch silently until they pick everything up', 'Small acts of empathy reduce stress and foster respectful interactions.'],
  ['A client submits an incomplete form missing two mandatory dates. What is the clearest way to help?', 'Point out the exact two missing fields politely and explain how to complete them', 'Hand the form back saying only "Incomplete"', 'Reject their application permanently', 'Guess the dates yourself to save time', 'Clear, specific guidance helps clients succeed accurately on the first resubmission.'],
  ['Your computer terminal freezes for 10 minutes while a line grows. What should you tell waiting clients?', 'Inform everyone clearly about the brief technical delay and switch to backup steps if authorized', 'Say nothing and stare at your screen', 'Complain loudly about the IT team', 'Close your booth and walk away without explanation', 'Proactive transparency turns anxious waits into patient, cooperative queues.'],
  ['A client thanks you for fast service and tries to hand you a $20 gift card. What should you do?', 'Thank them warmly but politely decline, explaining public servants cannot accept gifts', 'Accept it quietly so you do not offend them', 'Put it in the staff coffee jar', 'Accept it only after your shift ends', 'Declining gifts politely protects impartiality and ethical integrity.'],
  ['A deaf client hands you a written note asking where to submit a document. How should you respond?', 'Communicate clearly in writing or approved visual aids, maintain friendly eye contact, and guide them directly', 'Speak very loudly toward them', 'Point vaguely down the hall without writing anything', 'Ask a stranger in line to sign for you', 'Respectful written communication and clear guidance ensure accessible service.'],
  ['A regular business client asks you to skip routine verification because "you know me from every week." What should you do?', 'Greet them warmly while politely completing the required verification every time', 'Skip verification to reward their loyalty', 'Lecture them harshly for asking', 'Ask a junior clerk to bend the rule instead', 'Consistent compliance paired with polite warmth upholds fairness and security.'],
  ['You notice a client left their passport on the counter after walking away. What should you do immediately?', 'Secure the passport and call out or catch up to return it after confirming their identity', 'Leave it on the counter in case they come back', 'Mail it next week', 'Place it in an unlocked drawer until closing', 'Prompt, secure return prevents severe distress and protects sensitive identity documents.'],
  ['A client becomes tearful after learning a family item cannot legally enter the country. How should you handle it?', 'Respond with empathy, explain the rule gently and clearly, and outline all lawful options such as return or storage', 'Tell them crying will not change the law', 'Let the prohibited item through secretly', 'Walk away until they calm down', 'Compassionate clarity balances human empathy with strict adherence to law.'],
  ['Another team sends you an urgent request with unclear instructions. What is the most effective first step?', 'Contact the requester briefly to clarify the exact requirement before doing the work', 'Guess what they want and send a rough draft', 'Ignore the email until they clarify on their own', 'Forward it to someone else', 'Clarifying upfront avoids wasted effort and ensures complete, accurate internal client service.'],
  ['A client asks why a standard processing fee increased this year. What is the best reply?', 'Explain the updated fee schedule neutrally and direct them to the official published notice', 'Agree that the new fee is ridiculous', 'Refuse to answer questions about fees', 'Tell them to complain to politicians', 'Neutral, accurate explanations reflect professional public-service representation.'],
  ['You finish assisting a client, and you notice the lobby signage pointing to the exit has fallen down. What should you do?', 'Report or safely restore the sign promptly so incoming visitors are not confused', 'Ignore it because facilities staff will notice next week', 'Step over it carefully', 'Wait until a visitor gets lost first', 'Proactive attention to the client environment prevents confusion before it starts.'],
  ['A client starts speaking rapidly in anger about a past bad experience. What is the best listening approach?', 'Listen calmly without interrupting, acknowledge their frustration, and focus on solving today’s issue', 'Interrupt immediately and tell them to calm down', 'Tell them the past is irrelevant', 'Roll your eyes and wait for them to stop', 'Active, patient listening lowers emotional heat and enables constructive problem-solving.'],
  ['A coworker asks you to cover their busy client counter for 10 minutes during a sudden family emergency. Your own non-urgent filing can wait. What should you do?', 'Step in willingly to keep client service running smoothly', 'Refuse because filing is your assigned task', 'Close their counter and tell clients to wait', 'Agree only if they promise a favour back', 'Supporting teammates directly protects timely, uninterrupted service to the public.'],
];

const CONTEXT_SETTINGS = [
  'At a busy public service counter',
  'During a peak morning shift',
  'At an international arrivals desk',
  'At a regional client intake office',
  'During an afternoon service rush',
];

export function generateCrispClientService125(count, startOrder, rng, tracker) {
  const results = [];
  let iter = 0;
  while (results.length < count && iter < count * 3) {
    const core = CRISP_CLIENT_SERVICE_CORES[iter % CRISP_CLIENT_SERVICE_CORES.length];
    const [basePrompt, good, d1, d2, d3, why] = core;
    const settingIdx = Math.floor(iter / CRISP_CLIENT_SERVICE_CORES.length);
    const prompt =
      settingIdx === 0
        ? basePrompt
        : `${CONTEXT_SETTINGS[settingIdx % CONTEXT_SETTINGS.length]}, ${basePrompt[0].toLowerCase()}${basePrompt.slice(1)}`;
    iter++;
    if (!tracker.add(prompt)) continue;

    const { options, correctAnswer, distractorRationales } = buildShuffledMcq(
      [
        { label: good, rationale: `Correct — ${why}`, isCorrect: true },
        { label: d1, rationale: `Incorrect — fails professional service or compliance standards. ${why}`, isCorrect: false },
        { label: d2, rationale: `Incorrect — creates unnecessary friction or breaks fair procedure. ${why}`, isCorrect: false },
        { label: d3, rationale: `Incorrect — unhelpful or unprofessional approach. ${why}`, isCorrect: false },
      ],
      rng
    );

    results.push({
      id: `q_cbsa_csq_${String(results.length + 1).padStart(3, '0')}`,
      examId: 'exam_cbsa_otee',
      sectionId: 'sec_cbsa_client',
      questionType: 'sjt',
      competencyTag: 'Client Service Orientation',
      subSkillTag: 'Direct Client Service & De-Escalation',
      prompt,
      visualData: null,
      options,
      correctAnswer,
      explanation: why,
      distractorRationales,
      difficulty: (results.length % 3) + 1,
      targetSeconds: 40,
      sortOrder: startOrder + results.length,
    });
  }
  return results;
}
