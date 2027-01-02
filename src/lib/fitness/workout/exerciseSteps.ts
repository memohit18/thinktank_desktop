/** "Push-Up" and "push ups" are the same exercise. */
export function exerciseKey(name: string) {
  return name
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
    .map((word) => (word.length > 2 ? word.replace(/s$/, '') : word))
    .join(' ');
}

/** How to do each exercise of the home plans: get ready, move, come back. */
export const STEPS: Record<string, string[]> = {
  // Chest
  'Push Ups': [
    'Hands on the floor, a little wider than your shoulders. Body straight from head to heels.',
    'Bend your elbows and lower your chest until it is just above the floor.',
    'Push the floor away until your arms are straight. Keep your hips level.',
  ],
  'Incline Push Ups': [
    'Put your hands on a stable raised surface, such as a bench. Step back until your body is straight.',
    'Lower your chest to the edge with your elbows slightly tucked in.',
    'Push back up until your arms are straight.',
  ],
  'Decline Push Ups': [
    'Put your feet on a bench or a step and your hands on the floor under your shoulders.',
    'Keep your belly tight and lower your chest toward the floor.',
    'Push back up without letting your lower back sag.',
  ],
  'Knee Push Ups': [
    'Kneel with your hands under your shoulders. Keep a straight line from head to knees.',
    'Lower your chest until it is just above the floor.',
    'Push back up until your arms are straight.',
  ],
  'Wide Push Ups': [
    'Start like a push-up, with your hands clearly wider than your shoulders.',
    'Lower your chest between your hands.',
    'Push back up. Stop a little higher if your shoulders hurt.',
  ],
  'Dumbbell Floor Press': [
    'Lie on your back with your knees bent and the dumbbells above your chest.',
    'Lower them until your upper arms touch the floor gently.',
    'Press them back up above your chest.',
  ],
  'Dumbbell Bench Press': [
    'Lie on a flat bench, feet on the floor, dumbbells above your chest.',
    'Lower them to the sides of your chest, elbows slightly tucked in.',
    'Press them back up until your arms are straight.',
  ],
  'Incline Dumbbell Press': [
    'Tilt the bench up a little, sit back and hold the dumbbells at your upper chest.',
    'Press them straight up until they are above your shoulders.',
    'Lower them slowly to your upper chest.',
  ],
  'Dumbbell Flyes': [
    'Lie on a flat bench with the dumbbells above your chest, palms facing each other.',
    'With a small bend in your elbows, open your arms until you feel a stretch in your chest.',
    'Bring the dumbbells together again along the same arc.',
  ],
  'Barbell Bench Press': [
    'Lie on a bench with your eyes under the bar. Use safety bars or a helper for heavy sets.',
    'Lower the bar to the middle of your chest, never toward your neck.',
    'Press it back up until it is above your shoulders.',
  ],
  'Resistance Band Chest Press': [
    'Fix the band behind you at chest height, or run it behind your back. Hold one end in each hand.',
    'Press your hands forward until your arms are straight.',
    'Bring them back slowly to your chest. Do not let the band pull you.',
  ],
  'Chest Dips': [
    'Hold the dip bars with straight arms. Lean your upper body slightly forward.',
    'Lower yourself until your upper arms are about level with the floor.',
    'Push back up. Stop higher if your shoulders hurt.',
  ],
  // Back
  Superman: [
    'Lie face down with your arms stretched out in front.',
    'Lift your arms, chest and legs a little off the floor. Look down.',
    'Hold for one second, then lower slowly.',
  ],
  'Reverse Snow Angels': [
    'Lie face down with your arms by your sides, hands just off the floor.',
    'Sweep your arms in a wide arc until they are above your head.',
    'Sweep them back to your sides without touching the floor.',
  ],
  'Dumbbell Rows': [
    'Put one hand and one knee on a bench, back flat. Let the dumbbell hang from the other hand.',
    'Pull it toward your hip, with your elbow close to your body.',
    'Lower it until your arm is straight. Do all reps, then change sides.',
  ],
  'Dumbbell Pullover': [
    'Lie on a bench and hold one dumbbell with both hands above your chest.',
    'With your elbows slightly bent, lower it behind your head until you feel a stretch.',
    'Pull it back above your chest along the same arc.',
  ],
  'Barbell Rows': [
    'Hold the bar, bend your knees a little and lean forward from your hips. Keep your back flat.',
    'Pull the bar to your belly and squeeze your shoulder blades together.',
    'Lower it until your arms are straight. Keep your upper body still.',
  ],
  'Pull Ups': [
    'Hang from the bar with your palms facing away, a little wider than your shoulders.',
    'Pull your elbows down until your chin is above the bar.',
    'Lower yourself slowly until your arms are straight. Do not swing.',
  ],
  'Chin Ups': [
    'Hang from the bar with your palms facing you, shoulder-width apart.',
    'Pull your chest toward the bar until your chin is above it.',
    'Lower yourself slowly until your arms are straight.',
  ],
  'Wide Grip Pull Ups': [
    'Hang from the bar with your palms facing away, hands clearly wider than your shoulders.',
    'Pull your elbows down toward your sides until your chin reaches the bar.',
    'Lower yourself slowly until your arms are straight.',
  ],
  'Negative Pull Ups': [
    'Step on a stable box or bench so that your chin starts above the bar.',
    'Take your feet off and lower yourself as slowly as you can, 3 to 5 seconds.',
    'When your arms are straight, step up again for the next rep.',
  ],
  'Dead Hang': [
    'Hold the bar with your palms facing away, shoulder-width apart.',
    'Take your feet off the floor and hang with straight arms.',
    'Breathe calmly until the time is up, then step down. Do not drop.',
  ],
  'Resistance Band Rows': [
    'Fix the band in front of you at chest height, or sit and loop it around your feet.',
    'Sit or stand tall and pull your hands to your sides. Squeeze your shoulder blades together.',
    'Let your arms go forward again slowly.',
  ],
  'Band Pull Aparts': [
    'Hold the band in front of you at chest height with straight arms.',
    'Pull your hands apart until the band touches your chest.',
    'Come back slowly. Keep your shoulders low.',
  ],
  'Kettlebell Rows': [
    'Lean forward from your hips with a flat back. Let the kettlebell hang from one hand.',
    'Pull it toward your hip, with your elbow close to your body.',
    'Lower it slowly. Do all reps, then change sides.',
  ],
  // Shoulders
  'Pike Push Ups': [
    'Start like a push-up, then walk your feet in and lift your hips high, like an upside-down V.',
    'Bend your elbows and lower the top of your head toward the floor, a little in front of your hands.',
    'Push back up until your arms are straight. Keep your hips high.',
  ],
  'Dumbbell Shoulder Press': [
    'Hold the dumbbells at your shoulders, belly tight.',
    'Press them up until your arms are straight above your head.',
    'Lower them slowly to your shoulders. Do not lean back.',
  ],
  'Arnold Press': [
    'Hold the dumbbells in front of your shoulders with your palms facing you.',
    'Press up and turn your palms forward on the way.',
    'Turn them back while you lower the dumbbells.',
  ],
  'Lateral Raises': [
    'Stand tall with the dumbbells by your sides, elbows slightly bent.',
    'Lift your arms to the sides up to shoulder height.',
    'Lower them slowly. Do not swing.',
  ],
  'Front Raises': [
    'Stand tall with the dumbbells in front of your thighs.',
    'Lift your arms forward up to shoulder height.',
    'Lower them slowly. Do not lean back.',
  ],
  'Rear Delt Flyes': [
    'Lean forward from your hips with a flat back. Let the dumbbells hang.',
    'With slightly bent elbows, lift your arms to the sides.',
    'Lower them slowly. Keep your neck relaxed.',
  ],
  'Overhead Press': [
    'Hold the bar at your upper chest, hands just wider than your shoulders.',
    'Press it straight up until your arms are straight. Move your head back a little to let it pass.',
    'Lower it to your upper chest. Keep your belly tight.',
  ],
  'Upright Rows': [
    'Hold the bar in front of your thighs, hands about shoulder-width apart.',
    'Pull it up along your body, elbows first, to the height of your lower chest.',
    'Lower it slowly. Stop lower if your shoulders hurt.',
  ],
  'Resistance Band Shoulder Press': [
    'Stand on the band and hold the ends at your shoulders.',
    'Press your hands up until your arms are straight above your head.',
    'Lower them slowly to your shoulders. Do not lean back.',
  ],
  'Kettlebell Clean And Press': [
    'Start with the kettlebell between your feet, hips back and back flat.',
    'Stand up fast and guide it close to your body to your shoulder, then press it up.',
    'Lower it to your shoulder, then down. Do all reps, then change sides.',
  ],
  // Arms
  'Diamond Push Ups': [
    'Start like a push-up, with your hands together under your chest, thumbs and first fingers touching.',
    'Lower your chest to your hands, elbows close to your body.',
    'Push back up until your arms are straight.',
  ],
  'Bench Dips': [
    'Sit on the edge of a stable bench, hands beside your hips. Slide your hips off the edge.',
    'Bend your elbows straight back and lower your hips, at most until your upper arms are level.',
    'Push back up. Bend your knees to make it easier.',
  ],
  'Triceps Dips': [
    'Hold the dip bars with straight arms and keep your body upright.',
    'Lower yourself with your elbows pointing back, until your upper arms are about level.',
    'Push back up until your arms are straight.',
  ],
  'Negative Dips': [
    'Step up so that you start at the top of the dip bars with straight arms.',
    'Lower yourself as slowly as you can, 3 to 5 seconds.',
    'Put your feet down and step up again for the next rep.',
  ],
  'Dip Support Hold': [
    'Hold the dip bars and lift yourself up until your arms are straight.',
    'Push your shoulders down, away from your ears. Keep your body still.',
    'Breathe until the time is up, then step down.',
  ],
  'Bicep Curls': [
    'Stand tall with the dumbbells by your sides, palms facing forward.',
    'Bend your elbows and lift the dumbbells to your shoulders. Keep your elbows by your sides.',
    'Lower them slowly until your arms are straight.',
  ],
  'Hammer Curls': [
    'Stand tall with the dumbbells by your sides, palms facing each other.',
    'Lift them to your shoulders without turning your hands.',
    'Lower them slowly. Keep your elbows by your sides.',
  ],
  'Concentration Curls': [
    'Sit with your legs apart. Rest the back of your upper arm against your inner thigh.',
    'Lift the dumbbell toward your shoulder.',
    'Lower it slowly until your arm is straight. Then change sides.',
  ],
  'Overhead Triceps Extension': [
    'Hold one dumbbell with both hands above your head, arms straight.',
    'Bend only your elbows and lower it behind your head.',
    'Straighten your arms again. Keep your elbows pointing up.',
  ],
  'Triceps Kickbacks': [
    'Lean forward with a flat back, upper arms close to your sides, elbows bent.',
    'Straighten your arms behind you.',
    'Bend them again slowly. Your upper arms do not move.',
  ],
  'Barbell Curls': [
    'Stand tall and hold the bar with your palms facing forward, shoulder-width apart.',
    'Lift it to your upper chest. Keep your elbows by your sides.',
    'Lower it slowly until your arms are straight. Do not swing.',
  ],
  'Reverse Curls': [
    'Stand tall and hold the bar with your palms facing your thighs, shoulder-width apart.',
    'Lift it toward your shoulders with your knuckles up.',
    'Lower it slowly. Keep your wrists straight.',
  ],
  'Lying Triceps Extension': [
    'Lie on your back and hold the bar above your chest with straight arms.',
    'Bend only your elbows and lower the bar slowly to just behind your head.',
    'Straighten your arms again.',
  ],
  'Skull Crushers': [
    'Lie on a bench and hold the bar above your chest with straight arms.',
    'Bend only your elbows and lower the bar slowly toward the top of your head.',
    'Straighten your arms again. Start with a light weight.',
  ],
  'Resistance Band Curls': [
    'Stand on the band and hold the ends by your sides, palms facing forward.',
    'Lift your hands to your shoulders. Keep your elbows by your sides.',
    'Lower them slowly against the pull of the band.',
  ],
  'Resistance Band Triceps Extension': [
    'Stand on the band and bring the ends up behind your head, elbows pointing up.',
    'Straighten your arms above your head.',
    'Bend them again slowly. Keep your elbows close to your head.',
  ],
  // Legs
  'Bodyweight Squats': [
    'Stand with your feet about shoulder-width apart, toes slightly out.',
    'Push your hips back and bend your knees, as if you sit on a chair. Keep your heels down.',
    'Stand up again. Your knees point the same way as your toes.',
  ],
  'Jump Squats': [
    'Stand with your feet shoulder-width apart and go down into a squat.',
    'Jump straight up from your whole foot.',
    'Land softly with bent knees and go into the next squat.',
  ],
  Lunges: [
    'Stand tall and take a long step forward.',
    'Lower your back knee until it is just above the floor.',
    'Push off with your front foot to stand up. Change legs.',
  ],
  'Reverse Lunges': [
    'Stand tall and take a long step back.',
    'Lower your back knee until it is just above the floor. Your front heel stays down.',
    'Push through your front foot to stand up. Change legs.',
  ],
  'Split Squats': [
    'Stand with one foot well in front of the other.',
    'Lower your back knee straight down until it is just above the floor.',
    'Push up through your front foot. Do all reps, then change legs.',
  ],
  'Glute Bridges': [
    'Lie on your back with your knees bent and your feet flat on the floor.',
    'Push through your heels and lift your hips until your body is straight from shoulders to knees.',
    'Squeeze for one second, then lower slowly.',
  ],
  'Single Leg Glute Bridges': [
    'Lie on your back, one foot on the floor, the other leg straight out.',
    'Push through your heel and lift your hips. Keep them level.',
    'Lower slowly. Do all reps, then change legs.',
  ],
  'Calf Raises': [
    'Stand tall with your feet hip-width apart. Hold a wall for balance.',
    'Keep your legs straight and lift your heels as high as you can. Your toes stay on the floor.',
    'Pause for one second, then lower your heels slowly.',
  ],
  'Wall Sit': [
    'Lean your back against a wall and walk your feet forward.',
    'Slide down until your knees are bent about 90 degrees, above your ankles.',
    'Hold still and breathe until the time is up. Then slide back up.',
  ],
  'Goblet Squats': [
    'Hold one dumbbell upright against your chest. Feet about shoulder-width apart.',
    'Sit down between your knees with your chest up and your heels down.',
    'Stand up again.',
  ],
  'Dumbbell Lunges': [
    'Stand tall with a dumbbell in each hand.',
    'Take a long step forward and lower your back knee until it is just above the floor.',
    'Push off with your front foot to stand up. Change legs.',
  ],
  'Dumbbell Romanian Deadlifts': [
    'Stand with the dumbbells in front of your thighs, knees slightly bent.',
    'Push your hips back and lower the dumbbells along your legs. Keep your back flat.',
    'When you feel a stretch behind your thighs, push your hips forward to stand up.',
  ],
  'Bulgarian Split Squats': [
    'Stand in front of a bench and put the top of one foot on it behind you.',
    'Bend your front knee and lower yourself straight down.',
    'Push up through your front foot. Do all reps, then change legs.',
  ],
  'Step Ups': [
    'Stand in front of a stable, flat bench and put one whole foot on it.',
    'Push through that foot until you stand on the bench.',
    'Step down slowly. Do all reps, then change legs.',
  ],
  'Barbell Squats': [
    'Rest the bar on your upper back and hold it with both hands the whole time. Use safety bars.',
    'Push your hips back and bend your knees. Keep your heels down and your chest up.',
    'Push through your whole foot to stand up.',
  ],
  'Romanian Deadlifts': [
    'Stand with the bar in front of your thighs, knees slightly bent.',
    'Push your hips back and slide the bar down along your legs. Keep your back flat.',
    'When you feel a stretch behind your thighs, push your hips forward to stand up.',
  ],
  'Barbell Hip Thrusts': [
    'Sit with your upper back against a bench and the bar across your hips. Use a pad.',
    'Push through your heels and lift your hips until your body is level.',
    'Squeeze for one second, then lower slowly.',
  ],
  'Resistance Band Squats': [
    'Stand on the band, feet shoulder-width apart, and hold the ends at your shoulders.',
    'Push your hips back and sit down. Keep your heels down.',
    'Stand up against the pull of the band.',
  ],
  'Resistance Band Lateral Walks': [
    'Tie the band around your legs just above your knees. Bend your knees a little.',
    'Take a wide step to the side, then follow slowly with the other foot.',
    'Keep the band tight. Do the same number of steps the other way.',
  ],
  'Kettlebell Goblet Squats': [
    'Hold the kettlebell against your chest with both hands. Feet about shoulder-width apart.',
    'Sit down between your knees with your chest up and your heels down.',
    'Stand up again.',
  ],
  'Kettlebell Deadlifts': [
    'Stand with the kettlebell between your feet.',
    'Push your hips back, bend your knees a little and hold it with both hands. Keep your back flat.',
    'Stand up tall, then lower it the same way.',
  ],
  // Core
  Plank: [
    'Rest on your forearms and toes, elbows under your shoulders.',
    'Keep a straight line from head to heels. Tighten your belly and bottom.',
    'Hold still and breathe until the time is up. Your hips do not sag or rise.',
  ],
  'Side Plank': [
    'Lie on your side with your elbow under your shoulder, feet on top of each other.',
    'Lift your hips until your body is straight.',
    'Hold still and breathe, then change sides. Bend your knees to make it easier.',
  ],
  'Leg Raises': [
    'Lie on your back with straight legs, hands by your sides. Press your lower back into the floor.',
    'Lift your legs until they point up.',
    'Lower them slowly. Stop before your lower back leaves the floor.',
  ],
  Crunches: [
    'Lie on your back with your knees bent, hands lightly beside your head.',
    'Lift your shoulders off the floor and bring your ribs toward your hips.',
    'Lower slowly. Do not pull on your neck.',
  ],
  'Bicycle Crunches': [
    'Lie on your back, hands lightly beside your head, knees above your hips.',
    'Bring one elbow toward the opposite knee while the other leg goes straight.',
    'Change sides slowly and with control.',
  ],
  'Russian Twists': [
    'Sit with your knees bent and lean back a little. Keep your back straight.',
    'Turn your shoulders to one side and bring your hands beside your hip.',
    'Turn to the other side. Keep your heels down to make it easier.',
  ],
  'Dead Bug': [
    'Lie on your back, arms up, knees above your hips. Press your lower back into the floor.',
    'Lower one arm behind you and the opposite leg until they are just above the floor.',
    'Come back and change sides. Your lower back stays down.',
  ],
  'Bird Dog': [
    'Kneel with your hands under your shoulders and your knees under your hips.',
    'Stretch one arm forward and the opposite leg back until they are level.',
    'Hold for one second, come back and change sides. Keep your hips still.',
  ],
  'Hanging Knee Raises': [
    'Hang from the bar with straight arms.',
    'Lift your knees toward your chest and curl your hips up at the top.',
    'Lower your legs slowly. Do not swing.',
  ],
  'Hanging Leg Raises': [
    'Hang from the bar with straight arms and legs.',
    'Lift your legs in front of you, at least to hip height.',
    'Lower them slowly. Do not swing. Bend your knees if it is too hard.',
  ],
  'Dip Bar Knee Raises': [
    'Hold yourself up on the dip bars with straight arms, shoulders low.',
    'Lift your knees toward your chest.',
    'Lower them slowly. Do not swing.',
  ],
  'Decline Sit Ups': [
    'Tilt the bench down a little and lock it. Hook your feet firmly behind the rollers and lie back.',
    'Cross your arms on your chest and curl up until you sit.',
    'Lower yourself slowly, one part of your back at a time.',
  ],
  'Decline Crunches': [
    'Tilt the bench down a little and lock it. Hook your feet firmly behind the rollers and lie back.',
    'Lift only your shoulders and bring your ribs toward your hips.',
    'Lower slowly. Do not pull on your neck.',
  ],
  // Full body
  'Mountain Climbers': [
    'Start at the top of a push-up, hands under your shoulders.',
    'Bring one knee toward your chest, then switch legs quickly.',
    'Keep your hips low and your shoulders above your hands.',
  ],
  Burpees: [
    'Squat down and put your hands on the floor.',
    'Jump or step your feet back into a push-up position, then forward to your hands again.',
    'Stand up and jump with your arms up. Land softly.',
  ],
  'Jumping Jacks': [
    'Stand tall with your feet together and your arms by your sides.',
    'Jump your feet apart and lift your arms above your head.',
    'Jump back. Land softly on the front of your feet.',
  ],
  'High Knees': [
    'Stand tall with your feet hip-width apart.',
    'Run on the spot and lift your knees to hip height.',
    'Move your arms with your legs. Land softly.',
  ],
  'Dumbbell Thrusters': [
    'Hold the dumbbells at your shoulders, feet shoulder-width apart.',
    'Squat down with your chest up, then stand up fast.',
    'Use that push to press the dumbbells above your head. Lower them to your shoulders.',
  ],
  'Kettlebell Swings': [
    'Stand with the kettlebell a little in front of you. Push your hips back and hold it with both hands.',
    'Swing it back between your legs, then push your hips forward fast so it floats to chest height.',
    'Let it swing back down. Your back stays flat and your arms only guide it.',
  ],
  // Cardio
  'Treadmill Brisk Walk': [
    'Clip on the safety key and start slowly.',
    'Speed up until you breathe faster but can still talk.',
    'Walk slowly for the last two minutes before you stop.',
  ],
  'Treadmill Incline Walk': [
    'Clip on the safety key and walk flat for two minutes.',
    'Raise the slope until walking feels hard but you can still talk. Do not hold the handles.',
    'Go back to flat and walk slowly for the last two minutes.',
  ],
  'Treadmill Easy Jog': [
    'Clip on the safety key and walk for two minutes.',
    'Jog at a speed at which you can still talk. Take short, light steps.',
    'Walk slowly for the last two minutes before you stop.',
  ],
  'Treadmill Run Walk Intervals': [
    'Clip on the safety key and walk for three minutes.',
    'Run for one minute, then walk for one to two minutes. Repeat until the time is almost up.',
    'Walk slowly for the last three minutes before you stop.',
  ],
};

const STEPS_BY_KEY = new Map(
  Object.entries(STEPS).map(([name, steps]) => [exerciseKey(name), steps]),
);

/** Empty for an exercise without written steps, such as a gym machine. */
export function exerciseSteps(name: string) {
  return STEPS_BY_KEY.get(exerciseKey(name)) ?? [];
}
