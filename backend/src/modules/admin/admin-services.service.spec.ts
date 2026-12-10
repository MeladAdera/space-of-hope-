import { BadRequestException, NotFoundException } from '@nestjs/common';
import type { FreeServicesRepository } from '../free-services/free-services.repository.js';
import type {
  AdminHelpRequestDto,
  AdminVolunteerDto,
} from '../free-services/free-services.types.js';
import { AdminServicesService, fillCounts } from './admin-services.service.js';

const V = '11111111-1111-4111-8111-111111111111';

const volunteer = (extra: Partial<AdminVolunteerDto> = {}) =>
  ({
    id: V,
    status: 'approved',
    services: ['legal', 'work'],
    ...extra,
  }) as AdminVolunteerDto;

const request = (extra: Partial<AdminHelpRequestDto> = {}) =>
  ({
    id: 'r1',
    service: 'legal',
    status: 'new',
    volunteer: null,
    ...extra,
  }) as AdminHelpRequestDto;

function setup(
  req = request(),
  vol: AdminVolunteerDto | undefined = volunteer(),
) {
  const repo = {
    findRequest: vi.fn().mockResolvedValue(req),
    findVolunteer: vi.fn().mockResolvedValue(vol),
    updateRequest: vi.fn().mockResolvedValue(undefined),
    updateVolunteer: vi.fn().mockResolvedValue(undefined),
    deleteVolunteer: vi.fn().mockResolvedValue(false),
  };
  const service = new AdminServicesService(
    repo as unknown as FreeServicesRepository,
  );
  return { service, repo };
}

describe('AdminServicesService.updateRequest', () => {
  it('connects an approved volunteer who offers the service, and marks it matched', async () => {
    const { service, repo } = setup();
    await service.updateRequest('r1', { volunteerId: V });
    expect(repo.updateRequest).toHaveBeenCalledWith(
      'r1',
      'matched',
      V,
      undefined,
    );
  });

  it('refuses a volunteer who does not offer the service', async () => {
    const { service, repo } = setup(
      request(),
      volunteer({ services: ['health'] }),
    );
    await expect(
      service.updateRequest('r1', { volunteerId: V }),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(repo.updateRequest).not.toHaveBeenCalled();
  });

  it('refuses a volunteer who is not approved yet', async () => {
    const { service } = setup(request(), volunteer({ status: 'pending' }));
    await expect(
      service.updateRequest('r1', { volunteerId: V }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('refuses "matched" without a volunteer', async () => {
    const { service } = setup();
    await expect(
      service.updateRequest('r1', { status: 'matched' }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('takes the volunteer off when it goes back to "new" (undo)', async () => {
    const { service, repo } = setup(
      request({
        status: 'matched',
        volunteer: { id: V, name: 'x', contact: 'y' },
      }),
    );
    await service.updateRequest('r1', { status: 'new' });
    expect(repo.updateRequest).toHaveBeenCalledWith(
      'r1',
      'new',
      null,
      undefined,
    );
  });

  it('keeps the volunteer when it is done', async () => {
    const { service, repo } = setup(
      request({
        status: 'matched',
        volunteer: { id: V, name: 'x', contact: 'y' },
      }),
    );
    await service.updateRequest('r1', { status: 'done' });
    expect(repo.updateRequest).toHaveBeenCalledWith('r1', 'done', V, undefined);
  });

  it('saves an empty note as null, and refuses an empty change', async () => {
    const { service, repo } = setup();
    await service.updateRequest('r1', { adminNote: '' });
    expect(repo.updateRequest).toHaveBeenCalledWith('r1', 'new', null, null);
    await expect(service.updateRequest('r1', {})).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('answers 404 for a missing request', async () => {
    const { service, repo } = setup();
    repo.findRequest.mockResolvedValue(undefined);
    await expect(
      service.updateRequest('r1', { status: 'done' }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });
});

describe('AdminServicesService volunteers', () => {
  it('updates the status and the note', async () => {
    const { service, repo } = setup();
    await service.updateVolunteer(V, { status: 'paused', adminNote: 'مسافر' });
    expect(repo.updateVolunteer).toHaveBeenCalledWith(V, 'paused', 'مسافر');
  });

  it('answers 404 when deleting a missing volunteer', async () => {
    const { service } = setup();
    await expect(service.deleteVolunteer(V)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});

describe('fillCounts', () => {
  it('gives every status a count, with 0 for the missing ones', () => {
    expect(
      fillCounts(['new', 'matched', 'done'] as const, [
        { status: 'matched', count: 2 },
      ]),
    ).toEqual({
      new: 0,
      matched: 2,
      done: 0,
    });
  });
});
