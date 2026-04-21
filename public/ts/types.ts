export type UserRole = "student" | "faculty" | "employer";

export type JwtUser = {
  id: string;
  role: UserRole;
  name: string;
  email: string;
};

export type AuthResponse = {
  token: string;
  user: JwtUser;
};

export type ProjectStatus = "pending" | "approved" | "rejected";
export type Project = {
  _id: string;
  title: string;
  description: string;
  status: ProjectStatus;
  createdAt: string;
};

export type CertificationStatus = "pending" | "approved" | "rejected";
export type Certification = {
  _id: string;
  name: string;
  issuer: string;
  fileUrl: string;
  status: CertificationStatus;
  createdAt: string;
};

export type Skill = {
  _id: string;
  name: string;
  level: string;
  verified: boolean;
  createdAt: string;
};

export type StudentListItem = {
  _id: string;
  name: string;
  email: string;
  role: "student";
};

