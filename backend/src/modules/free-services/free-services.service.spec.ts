import {
  BadRequestException,
  HttpException,
  NotFoundException,
} from '@nestjs/common';
import type { VoterService } from '../../common/voter/voter.service.js';
import type { CreateHelpRequestDto } from './dto/create-help-request.dto.js';
import type { CreateVolunteerDto } from './dto/create-volunteer.dto.js';
import { CONTACT_PATTERN } from './dto/contact.js';
import type { FreeServicesRepository } from './free-services.repository.js';
import {
  DAILY_FORM_LIMIT,
  FreeServicesService,
} from './free-services.service.js';

const VOTER = '11111111-1111-4111-8111-111111111111';

const offer = (
  extra: Partial<CreateVolunteerDto> = {},
): CreateVolunteerDto => ({
  services: ['health'],
  name: 'سارة',
  citySlug: 'homs',
  contact: '+963 944 123 456',
  experience: 'طبيبة داخلية، ١٠ سنين',
  consent: true,
  ...extra,
});

const ask = (
  extra: Partial<CreateHelpRequestDto> = {},
): CreateHelpRequestDto => ({
  service: 'legal',
  citySlug: 'homs',
  body: 'بدّي حدا يشرحلي أوراق البيت والورثة',
  contact: 'me@example.com',
  consent: true,
  ...extra,
});

function setup(recentCount = 0) {
  const repo = {
    countByAuthorSince: vi.fn().mockResolvedValue(recentCount),
    createVolunteer: vi.fn().mockResolvedValue({ id: 'v1' }),
    createHelpRequest: vi.fn().mockResolvedValue({ id: 'r1' }),
    countApprovedVolunteers: vi.fn().mockResolvedValue(4),
  };
  const voters = { hash: vi.fn((id: string) => `hash:${id}`) };
  const service = new FreeServicesService(
    repo as unknown as FreeServicesRepository,
    voters as unknown as VoterService,
  );
  return { service, repo };
}

describe('FreeServicesService.offer', () => {
  it('saves the volunteer with the hashed device id, and empty extras as null', async () => {
    const { service, repo } = setup();
    await expect(
      service.offer(offer({ availability: '' }), VOTER),
    ).resolves.toEqual({ id: 'v1' });
    expect(repo.createVolunteer).toHaveBeenCalledWith(
      expect.objectContaining({
        authorHash: `hash:${VOTER}`,
        online: false,
        availability: null,
      }),
    );
  });

  it('accepts an online volunteer with no city', async () => {
    const { service, repo } = setup();
    await service.offer(offer({ citySlug: undefined, online: true }), VOTER);
    expect(repo.createVolunteer).toHaveBeenCalledWith(
      expect.objectContaining({ citySlug: null, online: true }),
    );
  });

  it('refuses a volunteer with no city who is not online', async () => {
    const { service, repo } = setup();
    await expect(
      service.offer(offer({ citySlug: undefined }), VOTER),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(repo.createVolunteer).not.toHaveBeenCalled();
  });

  it('pretends to succeed for bots that fill the honeypot, and saves nothing', async () => {
    const { service, repo } = setup();
    await service.offer(offer({ website: 'spam.example' }), VOTER);
    expect(repo.createVolunteer).not.toHaveBeenCalled();
  });

  it(`refuses after ${DAILY_FORM_LIMIT} offers in 24 hours`, async () => {
    const { service, repo } = setup(DAILY_FORM_LIMIT);
    const error = await service.offer(offer(), VOTER).catch((e: unknown) => e);
    expect((error as HttpException).getStatus()).toBe(429);
    expect(repo.createVolunteer).not.toHaveBeenCalled();
  });

  it('answers 404 when the city does not exist', async () => {
    const { service, repo } = setup();
    repo.createVolunteer.mockResolvedValue(undefined);
    await expect(service.offer(offer(), VOTER)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});

describe('FreeServicesService.ask', () => {
  it('saves the request with the hashed device id', async () => {
    const { service, repo } = setup();
    await expect(service.ask(ask(), VOTER)).resolves.toEqual({ id: 'r1' });
    expect(repo.countByAuthorSince).toHaveBeenCalledWith(
      'help_requests',
      `hash:${VOTER}`,
      24,
    );
    expect(repo.createHelpRequest).toHaveBeenCalledWith(
      expect.objectContaining({
        authorHash: `hash:${VOTER}`,
        service: 'legal',
      }),
    );
  });

  it(`refuses after ${DAILY_FORM_LIMIT} requests in 24 hours, and honours the honeypot`, async () => {
    const limited = setup(DAILY_FORM_LIMIT);
    const error = await limited.service
      .ask(ask(), VOTER)
      .catch((e: unknown) => e);
    expect((error as HttpException).getStatus()).toBe(429);

    const { service, repo } = setup();
    await service.ask(ask({ website: 'x' }), VOTER);
    expect(repo.createHelpRequest).not.toHaveBeenCalled();
  });

  it('answers 404 when the city does not exist', async () => {
    const { service, repo } = setup();
    repo.createHelpRequest.mockResolvedValue(undefined);
    await expect(service.ask(ask(), VOTER)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});

describe('CONTACT_PATTERN', () => {
  it.each([
    '+963 944 123 456',
    '0944123456',
    '00963-944-123-456',
    'a.b@mail.com',
  ])('accepts %s', (value) => expect(CONTACT_PATTERN.test(value)).toBe(true));
  it.each([
    '123',
    'hello',
    '+963 944 123 456 789 000',
    'a@b',
    'call me: 0944123456',
  ])('refuses %s', (value) => expect(CONTACT_PATTERN.test(value)).toBe(false));
});
