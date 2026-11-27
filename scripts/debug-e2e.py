import time
import json
import urllib.request
import urllib.error
import http.cookiejar

BASE = 'http://localhost:3000'
cj = http.cookiejar.CookieJar()
opener = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(cj))

def req(path, method='GET', body=None):
    url = BASE + path
    data = json.dumps(body).encode('utf-8') if body is not None else None
    headers = {'Content-Type': 'application/json'} if body is not None else {}
    r = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with opener.open(r, timeout=15) as resp:
            return resp.status, resp.read().decode('utf-8', 'ignore')
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode('utf-8', 'ignore')

email = f'test_{int(time.time())}@stepcraft.ai'
print('1. Register account:', req('/api/auth/register', 'POST', {'email': email, 'password': 'password123', 'name': 'Alex CAD'}))
print('2. Auth me (expect 20 credits):', req('/api/auth/me')[0], json.loads(req('/api/auth/me')[1])['user'])

c_job, b_job = req('/api/ai/create-job', 'POST', {'jobType': 'image_to_3d', 'prompt': 'Gear assembly'})
print('3. Create AI job (cost 10):', c_job, b_job)
job_id = json.loads(b_job)['jobId']

time.sleep(1.8)
print('4. Poll job:', req(f'/api/ai/job-status?jobId={job_id}'))
print('5. Download Gate before upgrade (expect 402):', req(f'/api/download?jobId={job_id}'))

print('6. Checkout Pro ($14.9):', req('/api/billing/checkout', 'POST', {'plan': 'pro'}))
print('7. Cancel auto-renew:', req('/api/billing/subscription', 'POST', {'action': 'cancel'}))
print('8. Resume auto-renew:', req('/api/billing/subscription', 'POST', {'action': 'resume'}))

c_dl, b_dl = req(f'/api/download?jobId={job_id}')
print('9. Download after Pro upgrade (expect 200 STL):', c_dl, b_dl[:50].replace('\n', ' '))

me_final = json.loads(req('/api/auth/me')[1])
print('10. Final ledger count:', len(me_final['ledger']), '| orders:', len(me_final['orders']), '| plan:', me_final['user']['plan'])
