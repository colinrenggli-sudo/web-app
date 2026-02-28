import { PrismaClient } from "@prisma/client";
import * as bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // Brands
  await prisma.brand.createMany({
    data: [
      { id: 1, brandName: "Technogym" },
      { id: 2, brandName: "Star Trac" },
      { id: 3, brandName: "Nautilus" },
      { id: 4, brandName: "Pulse Fitness" },
    ],
  });

  // Cardio Types
  await prisma.cardioType.createMany({
    data: [
      { id: 1, cardioTypeName: "Laufband" },
      { id: 2, cardioTypeName: "Velo" },
    ],
  });

  // Movement Patterns
  await prisma.movementPattern.create({
    data: { id: 1, movementPatternName: "Adduktion" },
  });

  // Locations
  await prisma.location.createMany({
    data: [
      { id: 1, locationName: "Luzern Bahnhof" },
      { id: 2, locationName: "Kriens" },
    ],
  });

  // Muscles
  await prisma.muscle.createMany({
    data: [
      { id: 7, muscleName: "biceps" },
      { id: 8, muscleName: "triceps" },
      { id: 9, muscleName: "forearms" },
      { id: 10, muscleName: "lower back" },
      { id: 11, muscleName: "lat" },
      { id: 12, muscleName: "lower trapezius" },
      { id: 13, muscleName: "upper trapezius" },
      { id: 14, muscleName: "rear deltoid" },
      { id: 15, muscleName: "middle deltoid" },
      { id: 16, muscleName: "front deltoid" },
      { id: 17, muscleName: "upper chest" },
      { id: 18, muscleName: "middle chest" },
      { id: 19, muscleName: "lower chest" },
      { id: 20, muscleName: "upper abs" },
      { id: 21, muscleName: "lower abs" },
      { id: 22, muscleName: "external abs" },
      { id: 23, muscleName: "adductors" },
      { id: 24, muscleName: "abductors" },
      { id: 25, muscleName: "glutes" },
      { id: 26, muscleName: "quadriceps" },
      { id: 27, muscleName: "calves" },
      { id: 28, muscleName: "hamstrings" },
    ],
  });

  // Machine Exercise Templates
  await prisma.machineExerciseTemplate.createMany({
    data: [
      { id: 3, name: "Preacher Curl" },
      { id: 4, name: "Biceps Curl" },
      { id: 5, name: "Trizeps Press" },
      { id: 6, name: "Back Extension" },
      { id: 7, name: "Machine Row" },
      { id: 8, name: "Lat Pulldown" },
      { id: 9, name: "T-Bar Row" },
      { id: 10, name: "Ab Crunch" },
      { id: 11, name: "Rotary Torso" },
      { id: 12, name: "Leg Press" },
      { id: 13, name: "Leg Press 45°" },
      { id: 14, name: "Hack-Squat" },
      { id: 15, name: "Leg Extension" },
      { id: 16, name: "Leg Curl" },
      { id: 17, name: "Glute Press" },
      { id: 18, name: "Hip Thrust" },
      { id: 19, name: "Hip Adduction" },
      { id: 20, name: "Hip Abduction" },
      { id: 21, name: "Seated Calf Press" },
      { id: 22, name: "Deltioid Raise" },
      { id: 23, name: "Shoulder Press" },
      { id: 24, name: "Pec Deck Fly", movementPatternId: 1 },
      { id: 25, name: "Rear Delt Fly" },
      { id: 26, name: "Chest Press" },
      { id: 27, name: "Decline Chest Press" },
      { id: 28, name: "Incline Chest Press" },
    ],
  });

  // Template Muscles
  await prisma.templateMuscle.createMany({
    data: [
      { id: 8, templateId: 3, muscleId: 7, isPrimary: true },
      { id: 9, templateId: 3, muscleId: 9, isPrimary: false },
      { id: 10, templateId: 4, muscleId: 7, isPrimary: true },
      { id: 11, templateId: 4, muscleId: 9, isPrimary: false },
      { id: 12, templateId: 5, muscleId: 8, isPrimary: true },
      { id: 13, templateId: 6, muscleId: 10, isPrimary: true },
      { id: 14, templateId: 7, muscleId: 11, isPrimary: true },
      { id: 15, templateId: 7, muscleId: 12, isPrimary: false },
      { id: 16, templateId: 8, muscleId: 11, isPrimary: true },
      { id: 17, templateId: 8, muscleId: 7, isPrimary: false },
      { id: 20, templateId: 10, muscleId: 20, isPrimary: true },
      { id: 21, templateId: 10, muscleId: 21, isPrimary: false },
      { id: 22, templateId: 10, muscleId: 22, isPrimary: false },
      { id: 23, templateId: 11, muscleId: 22, isPrimary: true },
      { id: 24, templateId: 11, muscleId: 21, isPrimary: false },
      { id: 25, templateId: 11, muscleId: 20, isPrimary: false },
      { id: 26, templateId: 12, muscleId: 26, isPrimary: true },
      { id: 27, templateId: 12, muscleId: 25, isPrimary: false },
      { id: 28, templateId: 12, muscleId: 28, isPrimary: false },
      { id: 29, templateId: 13, muscleId: 26, isPrimary: true },
      { id: 30, templateId: 13, muscleId: 25, isPrimary: true },
      { id: 31, templateId: 13, muscleId: 28, isPrimary: false },
      { id: 32, templateId: 14, muscleId: 26, isPrimary: true },
      { id: 33, templateId: 14, muscleId: 25, isPrimary: false },
      { id: 34, templateId: 14, muscleId: 28, isPrimary: false },
      { id: 35, templateId: 15, muscleId: 26, isPrimary: true },
      { id: 36, templateId: 16, muscleId: 28, isPrimary: true },
      { id: 37, templateId: 16, muscleId: 27, isPrimary: false },
      { id: 38, templateId: 17, muscleId: 25, isPrimary: true },
      { id: 39, templateId: 17, muscleId: 28, isPrimary: false },
      { id: 40, templateId: 18, muscleId: 25, isPrimary: true },
      { id: 41, templateId: 18, muscleId: 28, isPrimary: false },
      { id: 42, templateId: 19, muscleId: 23, isPrimary: true },
      { id: 43, templateId: 20, muscleId: 24, isPrimary: true },
      { id: 44, templateId: 20, muscleId: 25, isPrimary: false },
      { id: 45, templateId: 21, muscleId: 27, isPrimary: true },
      { id: 46, templateId: 22, muscleId: 15, isPrimary: true },
      { id: 47, templateId: 23, muscleId: 16, isPrimary: true },
      { id: 48, templateId: 23, muscleId: 15, isPrimary: true },
      { id: 49, templateId: 23, muscleId: 14, isPrimary: true },
      { id: 50, templateId: 23, muscleId: 8, isPrimary: false },
      { id: 51, templateId: 24, muscleId: 18, isPrimary: true },
      { id: 52, templateId: 24, muscleId: 7, isPrimary: false },
      { id: 53, templateId: 25, muscleId: 14, isPrimary: true },
      { id: 54, templateId: 25, muscleId: 12, isPrimary: false },
      { id: 55, templateId: 26, muscleId: 18, isPrimary: true },
      { id: 56, templateId: 26, muscleId: 8, isPrimary: false },
      { id: 57, templateId: 27, muscleId: 19, isPrimary: true },
      { id: 58, templateId: 27, muscleId: 8, isPrimary: false },
      { id: 59, templateId: 28, muscleId: 17, isPrimary: true },
      { id: 60, templateId: 28, muscleId: 8, isPrimary: false },
      { id: 61, templateId: 9, muscleId: 12, isPrimary: true },
      { id: 62, templateId: 9, muscleId: 7, isPrimary: false },
      { id: 63, templateId: 9, muscleId: 14, isPrimary: false },
    ],
  });

  // Exercises - all 66 from SQL dump
  const exercises = [
    { id: 34, exerciseCategory: "Maschine", name: "Preacher Curl", templateId: 3, brandId: 4, modelNumber: "111111", imagePath: "/images/exercises/preacher_curl_pulse.png" },
    { id: 36, exerciseCategory: "Maschine", name: "Preacher Curl", templateId: 3, brandId: 2, modelNumber: "111111", imagePath: "/images/exercises/preacher_curl_startrac.png" },
    { id: 37, exerciseCategory: "Maschine", name: "Biceps Curl", templateId: 4, brandId: 4, modelNumber: "111111", imagePath: "/images/exercises/biceps_curl_pulse.png" },
    { id: 38, exerciseCategory: "Maschine", name: "Biceps Curl", templateId: 4, brandId: 3, modelNumber: "111111", imagePath: "/images/exercises/biceps_curl_nautilus.png" },
    { id: 39, exerciseCategory: "Maschine", name: "Trizeps Press", templateId: 5, brandId: 3, modelNumber: "111111", imagePath: "/images/exercises/trizeps_press_nautilus.png" },
    { id: 40, exerciseCategory: "Maschine", name: "Back Extension", templateId: 6, brandId: 4, modelNumber: "111111", imagePath: "/images/exercises/back_extension_pulse.png" },
    { id: 41, exerciseCategory: "Maschine", name: "Back Extension", templateId: 6, brandId: 3, modelNumber: "111111", imagePath: "/images/exercises/back_extension_nautilus.png" },
    { id: 42, exerciseCategory: "Maschine", name: "Machine Row", templateId: 7, brandId: 4, modelNumber: "111111", imagePath: "/images/exercises/machine_row_pulse.png" },
    { id: 43, exerciseCategory: "Maschine", name: "Machine Row", templateId: 7, brandId: 3, modelNumber: "111111", imagePath: "/images/exercises/machine_row_nautilus.png" },
    { id: 44, exerciseCategory: "Maschine", name: "Lat Pulldown", templateId: 8, brandId: 4, modelNumber: "111111", imagePath: "/images/exercises/lat_pulldown_pulse.png" },
    { id: 45, exerciseCategory: "Maschine", name: "Lat Pulldown", templateId: 8, brandId: 3, modelNumber: "111111", imagePath: "/images/exercises/lat_pulldown_nautilus_1.png" },
    { id: 46, exerciseCategory: "Maschine", name: "Lat Pulldown", templateId: 8, brandId: 3, modelNumber: "111111", imagePath: "/images/exercises/lat_pulldown_nautilus_2.png" },
    { id: 47, exerciseCategory: "Maschine", name: "T-Bar Row", templateId: 9, brandId: 3, modelNumber: "111111", imagePath: "/images/exercises/tbar_row_nautilus.png" },
    { id: 48, exerciseCategory: "Maschine", name: "Ab Crunch", templateId: 10, brandId: 4, modelNumber: "111111", imagePath: "/images/exercises/ab_crunch_pulse.png" },
    { id: 49, exerciseCategory: "Maschine", name: "Ab Crunch", templateId: 10, brandId: 3, modelNumber: "111111", imagePath: "/images/exercises/ab_crunch_nautilus.png" },
    { id: 50, exerciseCategory: "Maschine", name: "Rotary Torso", templateId: 11, brandId: 4, modelNumber: "111111", imagePath: "/images/exercises/rotary_torso_pulse.png" },
    { id: 51, exerciseCategory: "Maschine", name: "Leg Press", templateId: 12, brandId: 4, modelNumber: "111111", imagePath: "/images/exercises/leg_press_pulse.png" },
    { id: 52, exerciseCategory: "Maschine", name: "Leg Press", templateId: 12, brandId: 3, modelNumber: "111111", imagePath: "/images/exercises/leg_press_nautilus.png" },
    { id: 55, exerciseCategory: "Maschine", name: "Leg Press 45°", templateId: 13, brandId: 3, modelNumber: "111111", imagePath: "/images/exercises/leg_press_45_nautilus.png" },
    { id: 56, exerciseCategory: "Maschine", name: "Hack-Squat", templateId: 14, brandId: 3, modelNumber: "111111", imagePath: "/images/exercises/hack_squat_nautilus.png" },
    { id: 57, exerciseCategory: "Maschine", name: "Leg Extension", templateId: 15, brandId: 4, modelNumber: "111111", imagePath: "/images/exercises/leg_extension_pulse.png" },
    { id: 58, exerciseCategory: "Maschine", name: "Leg Extension", templateId: 15, brandId: 3, modelNumber: "111111", imagePath: "/images/exercises/leg_extension_nautilus.png" },
    { id: 59, exerciseCategory: "Maschine", name: "Leg Curl", templateId: 16, brandId: 4, modelNumber: "111111", imagePath: "/images/exercises/leg_curl_pulse.png" },
    { id: 60, exerciseCategory: "Maschine", name: "Leg Curl", templateId: 16, brandId: 3, modelNumber: "111111", imagePath: "/images/exercises/leg_curl_nautilus.png" },
    { id: 61, exerciseCategory: "Maschine", name: "Glute Press", templateId: 17, brandId: 4, modelNumber: "111111", imagePath: "/images/exercises/glute_press_pulse.png" },
    { id: 62, exerciseCategory: "Maschine", name: "Glute Press", templateId: 17, brandId: 3, modelNumber: "111111", imagePath: "/images/exercises/glute_press_nautilus.png" },
    { id: 63, exerciseCategory: "Maschine", name: "Hip Thrust", templateId: 18, brandId: 3, modelNumber: "111111", imagePath: "/images/exercises/hip_thrust_nautilus.png" },
    { id: 64, exerciseCategory: "Maschine", name: "Hip Adduction", templateId: 19, brandId: 4, modelNumber: "111111", imagePath: "/images/exercises/hip_adduction_pulse.png" },
    { id: 65, exerciseCategory: "Maschine", name: "Hip Adduction", templateId: 19, brandId: 3, modelNumber: "111111", imagePath: "/images/exercises/hip_adduction_nautilus.png" },
    { id: 66, exerciseCategory: "Maschine", name: "Hip Abduction", templateId: 20, brandId: 4, modelNumber: "111111", imagePath: "/images/exercises/hip_abduction_pulse.png" },
    { id: 67, exerciseCategory: "Maschine", name: "Hip Abduction", templateId: 20, brandId: 3, modelNumber: "111111", imagePath: "/images/exercises/hip_abduction_nautilus.png" },
    { id: 68, exerciseCategory: "Maschine", name: "Seated Calf Press", templateId: 21, brandId: 4, modelNumber: "111111", imagePath: "/images/exercises/seated_calf_press_pulse.png" },
    { id: 69, exerciseCategory: "Maschine", name: "Seated Calf Press", templateId: 21, brandId: 3, modelNumber: "111111", imagePath: "/images/exercises/seated_calf_press_nautilus.png" },
    { id: 70, exerciseCategory: "Maschine", name: "Deltioid Raise", templateId: 22, brandId: 4, modelNumber: "111111", imagePath: "/images/exercises/deltoid_raise_pulse.png" },
    { id: 71, exerciseCategory: "Maschine", name: "Deltioid Raise", templateId: 22, brandId: 3, modelNumber: "111111", imagePath: "/images/exercises/deltoid_raise_nautilus.png" },
    { id: 72, exerciseCategory: "Maschine", name: "Shoulder Press", templateId: 23, brandId: 4, modelNumber: "111111", imagePath: "/images/exercises/shoulder_press_pulse.png" },
    { id: 73, exerciseCategory: "Maschine", name: "Shoulder Press", templateId: 23, brandId: 3, modelNumber: "111111", imagePath: "/images/exercises/shoulder_press_nautilus_1.png" },
    { id: 74, exerciseCategory: "Maschine", name: "Shoulder Press", templateId: 23, brandId: 3, modelNumber: "111111", imagePath: "/images/exercises/shoulder_press_nautilus_2.png" },
    { id: 75, exerciseCategory: "Maschine", name: "Rear Delt Fly", templateId: 25, brandId: 4, modelNumber: "111111", imagePath: "/images/exercises/rear_delt_fly_pulse.png" },
    { id: 76, exerciseCategory: "Maschine", name: "Rear Delt Fly", templateId: 25, brandId: 3, modelNumber: "111111", imagePath: "/images/exercises/rear_delt_fly_nautilus.png" },
    { id: 77, exerciseCategory: "Maschine", name: "Pec Deck Fly", templateId: 24, brandId: 3, modelNumber: "111111", imagePath: "/images/exercises/pec_deck_fly_nautilus.png" },
    { id: 78, exerciseCategory: "Maschine", name: "Pec Deck Fly", templateId: 24, brandId: 4, modelNumber: "111111", imagePath: "/images/exercises/pec_deck_fly_pulse.png" },
    { id: 79, exerciseCategory: "Maschine", name: "Chest Press", templateId: 26, brandId: 4, modelNumber: "111111", imagePath: "/images/exercises/chest_press_pulse.png" },
    { id: 80, exerciseCategory: "Maschine", name: "Chest Press", templateId: 26, brandId: 3, modelNumber: "111111", imagePath: "/images/exercises/chest_press_nautilus.png" },
    { id: 81, exerciseCategory: "Maschine", name: "Decline Chest Press", templateId: 27, brandId: 3, modelNumber: "111111", imagePath: "/images/exercises/decline_chest_press_nautilus.png" },
    { id: 82, exerciseCategory: "Maschine", name: "Incline Chest Press", templateId: 28, brandId: 2, modelNumber: "111111", imagePath: "/images/exercises/incline_chest_press_startrac.png" },
    { id: 83, exerciseCategory: "Körpergewicht", name: "Russian Twist", imagePath: "/images/exercises/russian_twist.png" },
    { id: 84, exerciseCategory: "Freigewicht", name: "Bent Over Row", imagePath: "/images/exercises/bent_over_row.png" },
    { id: 85, exerciseCategory: "Freigewicht", name: "Incline Dumbell Bench Press", imagePath: "/images/exercises/incline_dumbell_bench_press.png" },
    { id: 86, exerciseCategory: "Seilzug", name: "Tricep Pushdown", imagePath: "/images/exercises/tricep_pushdown.png" },
    { id: 87, exerciseCategory: "Seilzug", name: "Seated Cable Row", imagePath: "/images/exercises/seated_cable_row.png" },
    { id: 88, exerciseCategory: "Körpergewicht", name: "Pull Ups", imagePath: "/images/exercises/pull_ups.png" },
    { id: 89, exerciseCategory: "Körpergewicht", name: "Push Ups", imagePath: "/images/exercises/push_ups.png" },
    { id: 90, exerciseCategory: "Cardio", name: "Laufband", brandId: 4, modelNumber: "1111111111", cardioTypeId: 1, imagePath: "/images/exercises/laufband_pulse.png" },
    { id: 91, exerciseCategory: "Cardio", name: "Laufband", brandId: 2, modelNumber: "1111111111", cardioTypeId: 1, imagePath: "/images/exercises/laufband_startrac.png" },
    { id: 92, exerciseCategory: "Cardio", name: "Velo", brandId: 4, modelNumber: "1111111111", cardioTypeId: 2, imagePath: "/images/exercises/velo_pulse.png" },
    { id: 93, exerciseCategory: "Cardio", name: "Velo", brandId: 2, modelNumber: "1111111111", cardioTypeId: 2, imagePath: "/images/exercises/velo_startrac.png" },
    { id: 94, exerciseCategory: "Freigewicht", name: "Squat", imagePath: "/images/exercises/squat.png" },
    { id: 95, exerciseCategory: "Freigewicht", name: "Deadlift", imagePath: "/images/exercises/deadlift.png" },
    { id: 96, exerciseCategory: "Freigewicht", name: "Bench Press", imagePath: "/images/exercises/bench_press.png" },
    { id: 97, exerciseCategory: "Seilzug", name: "Cable Crunch", imagePath: "/images/exercises/cable_crunch.png" },
    { id: 98, exerciseCategory: "Seilzug", name: "Cable Bicep Curl", imagePath: "/images/exercises/cable_bicep_curl.png" },
    { id: 99, exerciseCategory: "Körpergewicht", name: "Neutral Grip Pull Ups", imagePath: "/images/exercises/neutral_grip_pull_ups.png" },
  ];

  for (const ex of exercises) {
    await prisma.exercise.create({ data: ex });
  }

  // Exercise Locations
  const exerciseLocations = [
    [34, 1], [36, 2], [37, 1], [38, 2], [39, 2], [40, 1], [41, 2], [42, 1], [43, 2], [44, 1],
    [45, 2], [46, 2], [47, 2], [48, 1], [49, 2], [50, 1], [51, 1], [52, 2], [55, 2], [56, 2],
    [57, 1], [58, 2], [59, 1], [60, 2], [61, 1], [62, 2], [63, 2], [64, 1], [65, 2], [66, 1],
    [67, 2], [68, 1], [69, 2], [70, 1], [71, 2], [72, 1], [73, 2], [74, 2], [75, 1], [76, 2],
    [77, 2], [78, 1], [79, 1], [80, 2], [81, 2], [82, 2], [90, 1], [91, 2], [92, 1], [93, 2],
    [94, 1], [94, 2], [95, 1], [95, 2], [96, 1], [96, 2], [97, 1], [97, 2], [98, 1], [98, 2],
    [99, 1], [99, 2],
  ];

  await prisma.exerciseLocation.createMany({
    data: exerciseLocations.map(([exerciseId, locationId]) => ({
      exerciseId,
      locationId,
    })),
  });

  // Exercise Muscles
  const exerciseMuscles: [number, number, number, boolean][] = [
    [5, 34, 7, true], [6, 34, 9, false], [11, 36, 7, true], [12, 36, 9, false],
    [14, 37, 7, true], [15, 37, 9, false], [17, 38, 7, true], [18, 38, 9, false],
    [20, 39, 8, true], [21, 40, 10, true], [22, 41, 10, true], [23, 42, 11, true],
    [24, 42, 12, false], [26, 43, 11, true], [27, 43, 12, false], [29, 44, 11, true],
    [30, 44, 7, false], [32, 45, 11, true], [33, 45, 7, false], [35, 46, 11, true],
    [36, 46, 7, false], [41, 48, 20, true], [42, 48, 21, false], [43, 48, 22, false],
    [44, 49, 20, true], [45, 49, 21, false], [46, 49, 22, false], [47, 50, 22, true],
    [48, 50, 21, false], [49, 50, 20, false], [50, 51, 26, true], [51, 51, 25, false],
    [52, 51, 28, false], [53, 52, 26, true], [54, 52, 25, false], [55, 52, 28, false],
    [62, 55, 26, true], [63, 55, 25, true], [64, 55, 28, false], [65, 56, 26, true],
    [66, 56, 25, false], [67, 56, 28, false], [68, 57, 26, true], [69, 58, 26, true],
    [70, 59, 28, true], [71, 59, 27, false], [73, 60, 28, true], [74, 60, 27, false],
    [76, 61, 25, true], [77, 61, 28, false], [79, 62, 25, true], [80, 62, 28, false],
    [82, 63, 25, true], [83, 63, 28, false], [85, 64, 23, true], [86, 65, 23, true],
    [87, 66, 24, true], [88, 66, 25, false], [90, 67, 24, true], [91, 67, 25, false],
    [93, 68, 27, true], [94, 69, 27, true], [95, 70, 15, true], [96, 71, 15, true],
    [97, 72, 16, true], [98, 72, 15, true], [99, 72, 14, true], [100, 72, 8, false],
    [104, 73, 16, true], [105, 73, 15, true], [106, 73, 14, true], [107, 73, 8, false],
    [111, 74, 16, true], [112, 74, 15, true], [113, 74, 14, true], [114, 74, 8, false],
    [118, 75, 14, true], [119, 75, 12, false], [121, 76, 14, true], [122, 76, 12, false],
    [124, 77, 18, true], [125, 77, 7, false], [127, 78, 18, true], [128, 78, 7, false],
    [130, 79, 18, true], [131, 79, 8, false], [133, 80, 18, true], [134, 80, 8, false],
    [136, 81, 19, true], [137, 81, 8, false], [139, 82, 17, true], [140, 82, 8, false],
    [142, 83, 22, true], [143, 83, 21, false], [144, 83, 20, false],
    [147, 85, 17, true], [148, 85, 8, false], [149, 86, 8, true],
    [150, 87, 11, true], [151, 87, 7, false], [152, 87, 12, false],
    [153, 88, 11, true], [154, 88, 7, false], [155, 89, 18, true], [156, 89, 8, false],
    [157, 94, 26, true], [158, 94, 25, false], [159, 95, 10, true], [160, 95, 25, false],
    [161, 95, 26, false], [162, 96, 18, true], [163, 96, 8, false],
    [164, 97, 20, true], [165, 97, 22, false], [166, 97, 21, false],
    [167, 98, 7, true], [168, 99, 11, true], [169, 99, 7, false],
    [170, 84, 12, true], [171, 84, 7, false], [172, 84, 14, false],
    [173, 47, 12, true], [174, 47, 7, false], [175, 47, 14, false],
  ];

  await prisma.exerciseMuscle.createMany({
    data: exerciseMuscles.map(([id, exerciseId, muscleId, isPrimary]) => ({
      id,
      exerciseId,
      muscleId,
      isPrimary,
    })),
  });

  // Users (with bcrypt hashed passwords)
  const users = [
    { id: 1, firstname: "Max", surname: "Muster", password: "123", email: "max.muster@test.com", goal: "endurance", birthdate: "2000-12-31" },
    { id: 2, firstname: "Test", surname: "User", password: "test123", email: "test.user@test.com", goal: "muscle_gain", birthdate: "1995-01-01" },
    { id: 3, firstname: "Colin", surname: "Renggli", password: "12345", email: "colin_renggli@hotmail.com", goal: "muscle_maintain", birthdate: "2004-03-03" },
  ];

  for (const user of users) {
    const hashedPassword = await bcrypt.hash(user.password, 10);
    await prisma.user.create({
      data: { ...user, password: hashedPassword },
    });
  }

  // Trainers (with bcrypt hashed passwords)
  const trainers = [
    { id: 1, firstname: "Colin", surname: "Renggli", password: "1234", email: "colin.renggli@gmail.com" },
    { id: 2, firstname: "Test", surname: "Trainer", password: "test123", email: "trainer@test.com" },
  ];

  for (const trainer of trainers) {
    const hashedPassword = await bcrypt.hash(trainer.password, 10);
    await prisma.trainer.create({
      data: { ...trainer, password: hashedPassword },
    });
  }

  // Sample Workout Plans
  await prisma.workoutPlan.create({
    data: {
      id: 98,
      userId: 3,
      name: "Test",
      locationId: 1,
      exercises: {
        createMany: {
          data: [
            { exerciseId: 40, exerciseOrder: 1, sets: 3, reps: 12, weight: 0, duration: 0, comment: "" },
            { exerciseId: 96, exerciseOrder: 2, sets: 3, reps: 12, weight: 0, duration: 0, comment: "" },
            { exerciseId: 37, exerciseOrder: 3, sets: 3, reps: 12, weight: 0, duration: 0, comment: "" },
            { exerciseId: 64, exerciseOrder: 4, sets: 3, reps: 12, weight: 0, duration: 0, comment: "" },
            { exerciseId: 59, exerciseOrder: 5, sets: 3, reps: 12, weight: 0, duration: 0, comment: "" },
            { exerciseId: 83, exerciseOrder: 6, sets: 3, reps: 12, weight: 0, duration: 0, comment: "" },
            { exerciseId: 86, exerciseOrder: 7, sets: 3, reps: 12, weight: 0, duration: 0, comment: "" },
            { exerciseId: 90, exerciseOrder: 8, sets: 0, reps: 0, weight: 0, duration: 10, comment: "" },
          ],
        },
      },
    },
  });

  await prisma.workoutPlan.create({
    data: {
      id: 92,
      userId: 3,
      name: "szeene plan 2",
      locationId: 1,
      exercises: {
        createMany: {
          data: [
            { exerciseId: 50, exerciseOrder: 1, sets: 3, reps: 12, weight: 0, duration: 0, comment: "" },
          ],
        },
      },
    },
  });

  // Body Measurements for Colin (userId: 3) - 3 months of data
  const bodyMeasurements = [
    // Weight (kg) - trending down from 82 to 78
    { userId: 3, date: new Date("2025-12-01"), type: "weight", value: 82.0, unit: "kg" },
    { userId: 3, date: new Date("2025-12-15"), type: "weight", value: 81.5, unit: "kg" },
    { userId: 3, date: new Date("2026-01-01"), type: "weight", value: 81.0, unit: "kg" },
    { userId: 3, date: new Date("2026-01-15"), type: "weight", value: 80.2, unit: "kg" },
    { userId: 3, date: new Date("2026-02-01"), type: "weight", value: 79.5, unit: "kg" },
    { userId: 3, date: new Date("2026-02-15"), type: "weight", value: 78.8, unit: "kg" },
    { userId: 3, date: new Date("2026-02-24"), type: "weight", value: 78.3, unit: "kg" },
    // Body fat (%) - trending down
    { userId: 3, date: new Date("2025-12-01"), type: "bodyFat", value: 18.0, unit: "%" },
    { userId: 3, date: new Date("2026-01-01"), type: "bodyFat", value: 17.2, unit: "%" },
    { userId: 3, date: new Date("2026-02-01"), type: "bodyFat", value: 16.1, unit: "%" },
    { userId: 3, date: new Date("2026-02-24"), type: "bodyFat", value: 15.5, unit: "%" },
    // Waist (cm) - trending down
    { userId: 3, date: new Date("2025-12-01"), type: "waist", value: 88, unit: "cm" },
    { userId: 3, date: new Date("2026-01-01"), type: "waist", value: 86, unit: "cm" },
    { userId: 3, date: new Date("2026-02-01"), type: "waist", value: 84, unit: "cm" },
    { userId: 3, date: new Date("2026-02-24"), type: "waist", value: 82, unit: "cm" },
    // Chest (cm)
    { userId: 3, date: new Date("2025-12-01"), type: "chest", value: 98, unit: "cm" },
    { userId: 3, date: new Date("2026-02-01"), type: "chest", value: 100, unit: "cm" },
    // Arm (cm)
    { userId: 3, date: new Date("2025-12-01"), type: "arm", value: 34, unit: "cm" },
    { userId: 3, date: new Date("2026-02-01"), type: "arm", value: 35.5, unit: "cm" },
  ];

  await prisma.bodyMeasurement.createMany({ data: bodyMeasurements });

  // Completed Workouts for Colin with per-set data
  const workoutDates = [
    new Date("2026-02-17T10:00:00"),
    new Date("2026-02-19T09:30:00"),
    new Date("2026-02-21T11:00:00"),
    new Date("2026-02-23T10:00:00"),
    new Date("2026-02-24T09:00:00"),
  ];

  for (let wi = 0; wi < workoutDates.length; wi++) {
    const workout = await prisma.completedWorkout.create({
      data: {
        userId: 3,
        workoutPlanId: 98,
        completedAt: workoutDates[wi],
        durationMin: 45 + Math.floor(Math.random() * 20),
        totalVolume: 8000 + wi * 500 + Math.floor(Math.random() * 1000),
      },
    });

    // Exercise 40 (Chest Press) - 3 sets
    const ex1 = await prisma.completedExercise.create({
      data: {
        completedWorkoutId: workout.id,
        exerciseId: 40,
        setsCompleted: 3,
        repsCompleted: 36,
        weightUsed: 60 + wi * 2.5,
      },
    });
    await prisma.completedSet.createMany({
      data: [
        { completedExerciseId: ex1.id, setNumber: 1, reps: 12, weight: 60 + wi * 2.5, setType: "normal" },
        { completedExerciseId: ex1.id, setNumber: 2, reps: 12, weight: 60 + wi * 2.5, setType: "normal" },
        { completedExerciseId: ex1.id, setNumber: 3, reps: 10, weight: 60 + wi * 2.5, setType: "normal" },
      ],
    });

    // Exercise 96 (Lat Pulldown) - 3 sets
    const ex2 = await prisma.completedExercise.create({
      data: {
        completedWorkoutId: workout.id,
        exerciseId: 96,
        setsCompleted: 3,
        repsCompleted: 34,
        weightUsed: 50 + wi * 2.5,
      },
    });
    await prisma.completedSet.createMany({
      data: [
        { completedExerciseId: ex2.id, setNumber: 1, reps: 12, weight: 50 + wi * 2.5, setType: "normal" },
        { completedExerciseId: ex2.id, setNumber: 2, reps: 12, weight: 50 + wi * 2.5, setType: "normal" },
        { completedExerciseId: ex2.id, setNumber: 3, reps: 10, weight: 50 + wi * 2.5, setType: "normal" },
      ],
    });

    // Exercise 37 (Leg Press) - 3 sets
    const ex3 = await prisma.completedExercise.create({
      data: {
        completedWorkoutId: workout.id,
        exerciseId: 37,
        setsCompleted: 3,
        repsCompleted: 30,
        weightUsed: 120 + wi * 5,
      },
    });
    await prisma.completedSet.createMany({
      data: [
        { completedExerciseId: ex3.id, setNumber: 1, reps: 10, weight: 120 + wi * 5, setType: "normal" },
        { completedExerciseId: ex3.id, setNumber: 2, reps: 10, weight: 120 + wi * 5, setType: "normal" },
        { completedExerciseId: ex3.id, setNumber: 3, reps: 10, weight: 120 + wi * 5, setType: "normal" },
      ],
    });
  }

  console.log("Seeding complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
