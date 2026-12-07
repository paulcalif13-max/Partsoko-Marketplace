import express from 'express';
import {
  submitFinanceApplication,
  getMyFinanceApplications,
  getAllFinanceApplications,
  updateFinanceApplicationStatus,
} from '../controllers/financeController';
import { protect, authorize } from '../middleware/authMiddleware';

const router = express.Router();

router.get('/', protect, authorize('ADMIN'), getAllFinanceApplications);
router.get('/all', protect, authorize('ADMIN'), getAllFinanceApplications);
router.post('/', submitFinanceApplication);
router.post('/apply', submitFinanceApplication);
router.get('/my-applications', protect, getMyFinanceApplications);
router.put('/:id', protect, authorize('ADMIN'), updateFinanceApplicationStatus);
router.patch('/:id/status', protect, authorize('ADMIN'), updateFinanceApplicationStatus);

export default router;
