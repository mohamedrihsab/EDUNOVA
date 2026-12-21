type ApiReq = { method?: string };
type ApiRes = {
  status: (code: number) => ApiRes;
  json: (body: unknown) => void;
};

export default function handler(_req: ApiReq, res: ApiRes) {
  res.status(200).json({
    status: 'ok',
    service: 'edunova-vercel-api',
    timestamp: new Date().toISOString(),
  });
}
