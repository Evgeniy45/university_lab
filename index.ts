enum StudentStatus {
    Active = "Active",
    Academic_Leave = "Academic_Leave",
    Graduated = "Graduated",
    Expelled = "Expelled"
}

enum CourseType {
    Mandatory = "Mandatory",
    Optional = "Optional",
    Special = "Special"
}

enum Semester {
    First = "First",
    Second = "Second"
}

enum GradeEnum { 
    Excellent = 5,
    Good = 4,
    Satisfactory = 3,
    Unsatisfactory = 2
}

enum Faculty {
    Computer_Science = "Computer_Science",
    Economics = "Economics",
    Law = "Law",
    Engineering = "Engineering"
}

interface Student {
    id: number;
    fullName: string;
    faculty: Faculty;
    year: number;
    status: StudentStatus;
    enrollmentDate: Date;
    groupNumber: string;
}

interface Course {
    id: number;
    name: string;
    type: CourseType;
    credits: number;
    semester: Semester;
    faculty: Faculty;
    maxStudents: number;
}

interface GradeEntry {
    studentId: number;
    courseId: number;
    grade: GradeEnum; 
    date: Date;
    semester: Semester;
}

class UniversityManagementSystem {
    // Внутрішні сховища даних
    private students: Student[] = [];
    private courses: Course[] = [];
    private grades: GradeEntry[] = [];
    private registrations: Map<number, number[]> = new Map();

    public addCourse(course: Course): void {
        this.courses.push(course);
    }

    // Зарахування студента
    public enrollStudent(studentInfo: Omit<Student, "id">): Student {
        const newId = this.students.length + 1;
        
        const newStudent: Student = {
            id: newId,
            ...studentInfo
        };

        this.students.push(newStudent);
        this.registrations.set(newId, []); 
        
        console.log(`Студента ${newStudent.fullName} успішно зараховано з ID: ${newId} (${newStudent.faculty})`);
        return newStudent;
    }

    // Реєстрація на курс
    public registerForCourse(studentId: number, courseId: number): void {
        const student = this.students.find(s => s.id === studentId);
        const course = this.courses.find(c => c.id === courseId);

        if (!student) throw new Error("Студента не знайдено");
        if (!course) throw new Error("Курс не знайдено");

        // Валідація: чи активний студент
        if (student.status !== StudentStatus.Active) {
            throw new Error(`Студент ${student.fullName} не активний, реєстрація неможлива.`);
        }

        // Валідація: відповідність факультету 
        if (course.type === CourseType.Mandatory && student.faculty !== course.faculty) {
            throw new Error(`Студент ${student.fullName} (${student.faculty}) не може зареєструватися на обов'язковий курс факультету ${course.faculty}`);
        }

        // Отримання кількості студентів на курсі
        let currentStudentsOnCourse = 0;
        this.registrations.forEach((courses) => {
            if (courses.includes(courseId)) currentStudentsOnCourse++;
        });

        // Валідація: перевірка кількості місць
        if (currentStudentsOnCourse >= course.maxStudents) {
            throw new Error(`На курсі "${course.name}" немає вільних місць`);
        }

        // Запис реєстрації
        const studentRegistrations = this.registrations.get(studentId) || [];
        if (studentRegistrations.includes(courseId)) {
            throw new Error(`Студент ${student.fullName} вже зареєстрований на курс "${course.name}"`);
        }

        studentRegistrations.push(courseId);
        this.registrations.set(studentId, studentRegistrations);
        console.log(`+ Студент ${student.fullName} зареєстрований на курс "${course.name}"`);
    }

    // Виставлення оцінки
    public setGrade(studentId: number, courseId: number, grade: GradeEnum): void {
        const studentRegistrations = this.registrations.get(studentId);
        if (!studentRegistrations || !studentRegistrations.includes(courseId)) {
            throw new Error(`Студент ID:${studentId} не зареєстрований на курс ID:${courseId}, оцінку виставити неможливо`);
        }

        const course = this.courses.find(c => c.id === courseId);
        if (!course) throw new Error("Курс не знайдено");

        const newGrade: GradeEntry = {
            studentId,
            courseId,
            grade,
            date: new Date(),
            semester: course.semester
        };

        this.grades.push(newGrade);
        console.log(`Grade: Оцінка ${grade} виставлена студенту ID:${studentId} за курс "${course.name}"`);
    }

    // Оновлення статусу студента
    public updateStudentStatus(studentId: number, newStatus: StudentStatus): void {
        const student = this.students.find(s => s.id === studentId);
        if (!student) throw new Error("Студента не знайдено");

        if (student.status === StudentStatus.Expelled && newStatus === StudentStatus.Academic_Leave) {
             console.warn(`Warning: Неможливо перевести виключеного студента ${student.fullName} в академ. відпустку`);
             return;
        }

        student.status = newStatus;
        console.log(`Status: Статус студента ${student.fullName} змінено на ${newStatus}`);
    }

    public getStudentsByFaculty(faculty: Faculty): Student[] {
        return this.students.filter(s => s.faculty === faculty);
    }

    public getStudentGrades(studentId: number): GradeEntry[] {
        return this.grades.filter(g => g.studentId === studentId);
    }

    public getAvailableCourses(faculty: Faculty, semester: Semester): Course[] {
        return this.courses.filter(c => c.faculty === faculty && c.semester === semester);
    }

    public calculateAverageGrade(studentId: number): number {
        const studentGrades = this.getStudentGrades(studentId);
        if (studentGrades.length === 0) return 0;

        const sum = studentGrades.reduce((acc, curr) => acc + curr.grade, 0);
        return sum / studentGrades.length;
    }

    public getTopStudentsByFaculty(faculty: Faculty): Student[] {
        const studentsOnFaculty = this.getStudentsByFaculty(faculty);
        return studentsOnFaculty.filter(student => {
            const avg = this.calculateAverageGrade(student.id);
            return avg === 5; 
        });
    }
}


const system = new UniversityManagementSystem();

console.log("--- 1. Створення курсів ---");
const courseJS = { id: 101, name: "JavaScript Basics", type: CourseType.Mandatory, credits: 5, semester: Semester.First, faculty: Faculty.Computer_Science, maxStudents: 2 };
const courseMath = { id: 102, name: "Higher Math", type: CourseType.Mandatory, credits: 4, semester: Semester.First, faculty: Faculty.Computer_Science, maxStudents: 50 };
const courseLaw = { id: 103, name: "Roman Law", type: CourseType.Mandatory, credits: 3, semester: Semester.First, faculty: Faculty.Law, maxStudents: 30 };

system.addCourse(courseJS);
system.addCourse(courseMath);
system.addCourse(courseLaw);

try {
    console.log("\n--- 2. Зарахування студентів ---");
    const s1 = system.enrollStudent({ fullName: "Іван Петренко", faculty: Faculty.Computer_Science, year: 1, status: StudentStatus.Active, enrollmentDate: new Date(), groupNumber: "CS-101" });
    const s2 = system.enrollStudent({ fullName: "Марія Коваленко", faculty: Faculty.Computer_Science, year: 1, status: StudentStatus.Active, enrollmentDate: new Date(), groupNumber: "CS-101" });
    const s3 = system.enrollStudent({ fullName: "Олексій Юрист", faculty: Faculty.Law, year: 1, status: StudentStatus.Active, enrollmentDate: new Date(), groupNumber: "LW-101" });

    console.log("\n--- 3. Реєстрація на курси ---");
    // Успішна реєстрація
    system.registerForCourse(s1.id, courseJS.id);
    system.registerForCourse(s2.id, courseJS.id);
    system.registerForCourse(s1.id, courseMath.id);
    
    // Реєстрація студента права на курс права
    system.registerForCourse(s3.id, courseLaw.id);

    console.log("\n--- 4. Перевірка валідації (Мають бути помилки) ---");
    
    // Спроба зареєструвати юриста на обов'язковий курс програмістів
    try {
        system.registerForCourse(s3.id, courseJS.id);
    } catch (e: any) {
        console.log(`Очікувана помилка: ${e.message}`);
    }

    // Спроба зареєструвати 3-го студента на курс JS (там ліміт 2 студенти)
    try {
        const s4 = system.enrollStudent({ fullName: "Зайвий Студент", faculty: Faculty.Computer_Science, year: 1, status: StudentStatus.Active, enrollmentDate: new Date(), groupNumber: "CS-101" });
        system.registerForCourse(s4.id, courseJS.id);
    } catch (e: any) {
        console.log(`Очікувана помилка: ${e.message}`);
    }

    console.log("\n--- 5. Виставлення оцінок ---");
    system.setGrade(s1.id, courseJS.id, GradeEnum.Excellent); 
    system.setGrade(s1.id, courseMath.id, GradeEnum.Good);    
    system.setGrade(s2.id, courseJS.id, GradeEnum.Excellent);

    console.log("\n--- 6. Аналітика ---");
    console.log(`Середній бал Івана (5 та 4): ${system.calculateAverageGrade(s1.id)}`);
    console.log(`Середній бал Марії (тільки 5): ${system.calculateAverageGrade(s2.id)}`);

    const topCS = system.getTopStudentsByFaculty(Faculty.Computer_Science);
    console.log("Відмінники CS (тільки ті, у кого 5.0):", topCS.map(s => s.fullName));

    console.log("\n--- 7. Пошук курсів ---");
    const availableCSCourses = system.getAvailableCourses(Faculty.Computer_Science, Semester.First);
    console.log("Доступні курси для CS на 1 семестр:", availableCSCourses.map(c => c.name));

    console.log("\n--- 8. Зміна статусу ---");
    system.updateStudentStatus(s3.id, StudentStatus.Expelled);
    system.updateStudentStatus(s3.id, StudentStatus.Academic_Leave);

} catch (error: any) {
    console.error("Критична помилка:", error.message);
}