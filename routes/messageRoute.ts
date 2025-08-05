import { Router } from 'express';
import { getMessages } from '../Controllers/MessageController';

const router = Router();

router.post('/', (req, res) => {
    res.send(req.body);
})

router.post('/getMessages', getMessages);


export default router;