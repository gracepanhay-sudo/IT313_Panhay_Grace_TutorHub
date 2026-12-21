export type TutoringSession ={
    id: string;
    title: string;
    subject: string;
    tutorName: string;
    tutorYear: string;
    description: string;
    day: string;
    startTime: string;
    endTime: string;
    location: string;
    category: string;
    distanceM: number;
};

export type Booking ={
    id: string;
    sessionId: string;
    studentName: string;
    studentEmail: string;
    bookedAt: string;
};