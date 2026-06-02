import { Router } from 'express';
import { validate } from '../../middleware/validate.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { getSingleParam, requireAuthContext } from '../../utils/request.js';
import { patientService } from './patient.service.js';
import type { ListPatientsQuery, PatientInput, PatientUpdateInput } from './patient.schemas.js';
import {
  createPatientSchema,
  listPatientsSchema,
  patientIdSchema,
  updatePatientSchema
} from './patient.schemas.js';

export const patientRouter = Router();

patientRouter.get(
  '/',
  validate(listPatientsSchema),
  asyncHandler(async (req, res) => {
    const auth = requireAuthContext(req);
    const result = await patientService.listForUser(auth.sub, req.query as unknown as ListPatientsQuery);
    res.json(result);
  })
);

patientRouter.post(
  '/',
  validate(createPatientSchema),
  asyncHandler(async (req, res) => {
    const auth = requireAuthContext(req);
    const patient = await patientService.createForUser(auth.sub, req.body as PatientInput);
    res.status(201).json(patient);
  })
);

patientRouter.get(
  '/:id',
  validate(patientIdSchema),
  asyncHandler(async (req, res) => {
    const auth = requireAuthContext(req);
    const patientId = getSingleParam(req.params.id, 'id');
    const patient = await patientService.getForUser(auth.sub, patientId);
    res.json(patient);
  })
);

patientRouter.put(
  '/:id',
  validate(updatePatientSchema),
  asyncHandler(async (req, res) => {
    const auth = requireAuthContext(req);
    const patientId = getSingleParam(req.params.id, 'id');
    const patient = await patientService.updateForUser(auth.sub, patientId, req.body as PatientUpdateInput);
    res.json(patient);
  })
);

patientRouter.delete(
  '/:id',
  validate(patientIdSchema),
  asyncHandler(async (req, res) => {
    const auth = requireAuthContext(req);
    const patientId = getSingleParam(req.params.id, 'id');
    const result = await patientService.deleteForUser(auth.sub, patientId);
    res.json(result);
  })
);
