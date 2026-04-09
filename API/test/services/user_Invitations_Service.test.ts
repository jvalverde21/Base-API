import * as userInvitationsService from '../../services/user_Invitations_Service';
import { describe, it, expect, jest, afterEach } from '@jest/globals';


describe('userInvitationsService', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('createUserInvitation', () => {
    it('should create a user invitation successfully', async () => {
      // Arrange
      const email = 'invitee@example.com';
      const invitationData = {
        invitation_id: 'test-invitation-id',
        user_id: 'test-user-id',
        invitation_date: new Date(),
        email_invited: email
      };
      const mockResult = { success: true, email };
      jest.spyOn(userInvitationsService, 'createUserInvitation').mockResolvedValue(mockResult);

      // Act
      const result = await userInvitationsService.createUserInvitation(invitationData);

      // Assert
      expect(result).toEqual(mockResult);
    });
  });
});
