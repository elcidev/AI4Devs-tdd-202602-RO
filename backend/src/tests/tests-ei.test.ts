jest.mock('../domain/models/Candidate');
jest.mock('../domain/models/Education');
jest.mock('../domain/models/WorkExperience');
jest.mock('../domain/models/Resume');

import { Candidate } from '../domain/models/Candidate';
import { Education } from '../domain/models/Education';
import { WorkExperience } from '../domain/models/WorkExperience';
import { Resume } from '../domain/models/Resume';
import { addCandidate } from '../application/services/candidateService';

const MockCandidate = Candidate as jest.MockedClass<typeof Candidate>;
const MockEducation = Education as jest.MockedClass<typeof Education>;
const MockWorkExperience = WorkExperience as jest.MockedClass<typeof WorkExperience>;
const MockResume = Resume as jest.MockedClass<typeof Resume>;

const validCandidateData = {
    firstName: 'Ana',
    lastName: 'García',
    email: 'ana.garcia@example.com',
    phone: '612345678',
    address: 'Calle Mayor 1',
};

beforeEach(() => {
    jest.clearAllMocks();

    MockCandidate.mockImplementation((data: any): any => ({
        ...data,
        education: [],
        workExperience: [],
        resumes: [],
        save: jest.fn().mockResolvedValue({ id: 1, email: data.email }),
    }));

    MockEducation.mockImplementation((data: any): any => ({
        ...data,
        save: jest.fn().mockResolvedValue({ id: 10 }),
    }));

    MockWorkExperience.mockImplementation((data: any): any => ({
        ...data,
        save: jest.fn().mockResolvedValue({ id: 20 }),
    }));

    MockResume.mockImplementation((data: any): any => ({
        ...data,
        save: jest.fn().mockResolvedValue({ id: 30 }),
    }));
});

describe('Validación de datos de entrada', () => {
    test('lanza error si firstName está ausente', async () => {
        await expect(
            addCandidate({ lastName: 'García', email: 'a@b.com' })
        ).rejects.toThrow('Invalid name');
    });

    test('lanza error si firstName contiene caracteres inválidos', async () => {
        await expect(
            addCandidate({ firstName: 'John123', lastName: 'Doe', email: 'a@b.com' })
        ).rejects.toThrow('Invalid name');
    });

    test('lanza error si el email es inválido', async () => {
        await expect(
            addCandidate({ firstName: 'Ana', lastName: 'García', email: 'no-es-un-email' })
        ).rejects.toThrow('Invalid email');
    });

    test('lanza error si el teléfono tiene formato incorrecto', async () => {
        await expect(
            addCandidate({ ...validCandidateData, phone: '12345678' })
        ).rejects.toThrow('Invalid phone');
    });

    test('no lanza error con datos válidos', async () => {
        await expect(addCandidate(validCandidateData)).resolves.not.toThrow();
    });
});

describe('Persistencia en base de datos', () => {
    test('guarda el candidato y devuelve el registro guardado', async () => {
        const result = await addCandidate(validCandidateData);
        expect(MockCandidate).toHaveBeenCalledTimes(1);
        expect(result).toMatchObject({ id: 1 });
    });

    test('guarda los registros de educación', async () => {
        const data = {
            ...validCandidateData,
            educations: [
                { institution: 'MIT', title: 'Computer Science', startDate: '2020-01-01' },
            ],
        };
        await addCandidate(data);
        expect(MockEducation).toHaveBeenCalledTimes(1);
        const educationInstance = MockEducation.mock.results[0].value;
        expect(educationInstance.save).toHaveBeenCalledTimes(1);
    });

    test('guarda los registros de experiencia laboral', async () => {
        const data = {
            ...validCandidateData,
            workExperiences: [
                { company: 'Acme Corp', position: 'Developer', startDate: '2021-03-01' },
            ],
        };
        await addCandidate(data);
        expect(MockWorkExperience).toHaveBeenCalledTimes(1);
        const experienceInstance = MockWorkExperience.mock.results[0].value;
        expect(experienceInstance.save).toHaveBeenCalledTimes(1);
    });

    test('guarda el CV del candidato', async () => {
        const data = {
            ...validCandidateData,
            cv: { filePath: '/uploads/cv.pdf', fileType: 'application/pdf' },
        };
        await addCandidate(data);
        expect(MockResume).toHaveBeenCalledTimes(1);
        const resumeInstance = MockResume.mock.results[0].value;
        expect(resumeInstance.save).toHaveBeenCalledTimes(1);
    });

    test('lanza error de email duplicado cuando Prisma devuelve P2002', async () => {
        expect.assertions(1);
        const p2002Error = Object.assign(new Error('Unique constraint failed'), { code: 'P2002' });
        MockCandidate.mockImplementation((data: any): any => ({
            ...data,
            education: [],
            workExperience: [],
            resumes: [],
            save: jest.fn().mockRejectedValue(p2002Error),
        }));
        await expect(addCandidate(validCandidateData)).rejects.toThrow(
            'The email already exists in the database'
        );
    });
});
