"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Users, Clock, Search, Heart } from "lucide-react";
import { useState } from "react";

const demoCourses = [
  { id: 1, name: "Yoga Basics", day: "Montag", time: "09:00", duration: 60, instructor: "Anna M.", spots: 12, category: "Yoga", enrolled: true },
  { id: 2, name: "Spinning", day: "Montag", time: "17:30", duration: 45, instructor: "Tom K.", spots: 20, category: "Cardio", enrolled: true },
  { id: 3, name: "Rückenfit", day: "Dienstag", time: "10:00", duration: 45, instructor: "Lisa S.", spots: 15, category: "Kraft", enrolled: false },
  { id: 4, name: "Pilates", day: "Mittwoch", time: "08:30", duration: 50, instructor: "Anna M.", spots: 12, category: "Yoga", enrolled: false },
  { id: 5, name: "HIIT Training", day: "Mittwoch", time: "18:00", duration: 30, instructor: "Tom K.", spots: 18, category: "Cardio", enrolled: false },
  { id: 6, name: "Bauch Beine Po", day: "Donnerstag", time: "09:30", duration: 45, instructor: "Lisa S.", spots: 20, category: "Kraft", enrolled: false },
  { id: 7, name: "Zumba", day: "Freitag", time: "17:00", duration: 60, instructor: "Maria P.", spots: 25, category: "Cardio", enrolled: false },
];

const courseGradients: Record<string, string> = {
  Yoga: "from-purple-500 to-violet-600",
  Cardio: "from-rose-500 to-red-500",
  Kraft: "from-blue-500 to-indigo-600",
};

const courseBgColors: Record<string, string> = {
  Yoga: "bg-purple-50 text-purple-700",
  Cardio: "bg-rose-50 text-rose-700",
  Kraft: "bg-blue-50 text-blue-700",
};

export default function CoursesPage() {
  const [searchTerm, setSearchTerm] = useState("");

  const enrolledCourses = demoCourses.filter((c) => c.enrolled);
  const recommendedCourses = demoCourses.filter((c) => {
    const matchesSearch = !searchTerm || c.name.toLowerCase().includes(searchTerm.toLowerCase());
    return !c.enrolled && matchesSearch;
  });

  return (
    <div className="pb-24">
      {/* Header */}
      <div className="px-5 pt-6 pb-2">
        <h2 className="text-lg font-bold text-gray-900 tracking-tight">DeinLogo</h2>
      </div>

      {/* Search */}
      <div className="px-5 py-3">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <Input
            placeholder="Suche nach Kursen"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 h-11 rounded-xl border-gray-200 bg-gray-50/80 focus:bg-white"
          />
        </div>
      </div>

      {/* Enrolled Courses */}
      {enrolledCourses.length > 0 && (
        <div className="px-5 py-3 animate-fade-in-up">
          <h3 className="text-base font-bold text-gray-900 mb-3">Angemeldete Kurse</h3>
          <div className="flex gap-3 overflow-x-auto pb-2 -mx-5 px-5 snap-x snap-mandatory">
            {enrolledCourses.map((course) => (
              <div
                key={course.id}
                className="min-w-[200px] max-w-[200px] snap-start"
              >
                <div
                  className={`relative h-28 rounded-2xl bg-gradient-to-br ${courseGradients[course.category] || "from-gray-500 to-gray-600"
                    } p-4 flex flex-col justify-end overflow-hidden`}
                >
                  <div className="absolute inset-0 bg-black/10" />
                  <div className="relative z-10">
                    <p className="text-white text-xs font-medium opacity-80">{course.instructor}</p>
                    <h4 className="text-white font-bold text-base">{course.name}</h4>
                  </div>
                  <button className="absolute top-3 right-3 z-10 h-7 w-7 rounded-full bg-white/20 backdrop-blur flex items-center justify-center">
                    <Heart className="h-3.5 w-3.5 text-white fill-white" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recommended Courses */}
      <div className="px-5 py-3 animate-fade-in-up" style={{ animationDelay: "0.1s" }}>
        <h3 className="text-base font-bold text-gray-900 mb-3">Empfohlene Kurse</h3>
        <div className="space-y-2.5 stagger-children">
          {recommendedCourses.map((course) => (
            <Card key={course.id} className="border-0 shadow-sm rounded-2xl overflow-hidden">
              <CardContent className="p-0">
                <div className="flex items-center gap-3 p-4">
                  {/* Course icon */}
                  <div
                    className={`h-14 w-14 rounded-xl bg-gradient-to-br ${courseGradients[course.category] || "from-gray-500 to-gray-600"
                      } flex items-center justify-center shrink-0`}
                  >
                    <span className="text-white text-lg font-bold">
                      {course.name.charAt(0)}
                    </span>
                  </div>

                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-gray-900 text-sm">{course.name}</h4>
                    <Badge className={`text-[10px] mt-1 rounded-lg border-0 ${courseBgColors[course.category] || "bg-gray-50 text-gray-700"}`}>
                      {course.category}
                    </Badge>
                    <p className="text-xs text-gray-400 mt-1">
                      {course.day} · {course.time} Uhr · {course.instructor}
                    </p>
                  </div>

                  <div className="text-right space-y-1 shrink-0">
                    <div className="flex items-center gap-1 text-xs text-gray-400 justify-end">
                      <Clock className="h-3 w-3" />
                      {course.duration} Min
                    </div>
                    <div className="flex items-center gap-1 text-xs text-gray-400 justify-end">
                      <Users className="h-3 w-3" />
                      {course.spots} Plätze
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
          {recommendedCourses.length === 0 && (
            <p className="text-center text-sm text-gray-400 py-6">Keine Kurse gefunden.</p>
          )}
        </div>
      </div>
    </div>
  );
}
