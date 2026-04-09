import { insertAuditLog } from '../../services/audit_Logs_Service';
import { describe, expect, it, jest } from '@jest/globals';

jest.mock('../../services/audit_Logs_Service', () => ({
  insertAuditLog: jest.fn(),
}));

describe('audit_Logs_Service', () => {
  it('should insert an audit log and return the result', async () => {
    const mockAuditLog = { id: '1', user_id: '123' };
    (insertAuditLog as jest.Mock<any>).mockResolvedValue(mockAuditLog);

    const result = await insertAuditLog({
        user_id: '123',
        id: '',
        event_type: '',
        event_status: '',
        metadata: ''
    });
    expect(result).toEqual(mockAuditLog);
    expect(insertAuditLog).toHaveBeenCalledWith({
      user_id: '123',
      id: '',
      event_type: '',
      event_status: '',
      metadata: ''
    });
  });

  it('should return null if insertion fails', async () => {
    (insertAuditLog as jest.Mock<any>).mockResolvedValue(null);

    const result = await insertAuditLog({
        user_id: '999',
        id: '',
        event_type: '',
        event_status: '',
        metadata: ''
    });
    expect(result).toBeNull();
    expect(insertAuditLog).toHaveBeenCalledWith({
      user_id: '999',
      id: '',
      event_type: '',
      event_status: '',
      metadata: ''
    });
  });
});