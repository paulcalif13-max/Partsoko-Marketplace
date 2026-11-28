import express from 'express';
import {
  submitFinanceApplication,
  getMyFinanceApplications,
  getAllFinanceApplications,
  updateFinanceApplicationStatus,
} from '../controllers/financeController';
import { protect } from '../middleware/authMiddleware';

const router = express.Router();

router.get('/', getAllFinanceApplications);
router.get('/all', getAllFinanceApplications);
router.post('/', submitFinanceApplication);
router.post('/apply', submitFinanceApplication);
router.get('/my-applications', protect, getMyFinanceApplications);
router.put('/:id', updateFinanceApplicationStatus);
router.patch('/:id/status', updateFinanceApplicationStatus);

export default router;
