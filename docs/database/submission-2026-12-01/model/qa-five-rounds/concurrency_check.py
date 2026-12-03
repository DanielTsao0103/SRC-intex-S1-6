"""Two bounded real-session serialization checks, not a load/stress test."""
import os
import subprocess
import time

CMD=['/opt/homebrew/bin/psql','-X','-qAt','-v','ON_ERROR_STOP=1']
ENV=os.environ.copy()
def run(sql: str) -> subprocess.CompletedProcess[str]:
    return subprocess.run(CMD,input='SET search_path=src_course,public;'+sql,text=True,capture_output=True,env=ENV)

def fixture(n: int) -> None:
    sql=f"""BEGIN;
INSERT INTO work_log VALUES({n},'CONCURRENT{n}',2,NULL,now());
INSERT INTO work_revision VALUES({n},{n},1,'dddddddd-dddd-4ddd-8ddd-{n:012d}','2026-01-20','volunteer',60,'Synthetic concurrency test',3,now());
INSERT INTO work_allocation VALUES({n*2},{n},1,1,NULL,'JOB',40),({n*2+1},{n},2,2,NULL,'JOB',20);
COMMIT;"""
    result=run(sql)
    assert result.returncode==0,result.stderr

def contend(first_sql: str, second_sql: str, expected: str) -> float:
    first=subprocess.Popen(CMD,stdin=subprocess.PIPE,stdout=subprocess.PIPE,stderr=subprocess.PIPE,text=True,env=ENV)
    assert first.stdin and first.stdout
    first.stdin.write('SET search_path=src_course,public;BEGIN;'+first_sql+";SELECT 'LOCK_HELD';SELECT pg_sleep(2);COMMIT;\n")
    first.stdin.close()
    while True:
        line=first.stdout.readline()
        if 'LOCK_HELD' in line:break
        if not line:raise RuntimeError('First session did not acquire its lock')
    started=time.monotonic()
    second=run(second_sql)
    elapsed=time.monotonic()-started
    first.wait(timeout=10)
    assert first.returncode==0
    assert second.returncode!=0 and expected in second.stderr,second.stderr
    assert elapsed>=1.0,elapsed
    return elapsed

fixture(201)
seconds=contend('UPDATE work_allocation SET minutes=80 WHERE work_allocation_id=402',"INSERT INTO work_review VALUES(201,201,'approved',3,now(),'test');",'Allocation minutes must equal actual duration')
assert run('SELECT count(*) FROM work_review WHERE work_revision_id=201;').stdout.strip()=='0'
print(f'PASS: approval waited {seconds:.2f}s for allocation edit, then rejected100minutes against60actual; no approval persisted.')
fixture(202)
seconds=contend("INSERT INTO work_review VALUES(202,202,'approved',3,now(),'test')",'UPDATE work_allocation SET minutes=80 WHERE work_allocation_id=404;','Reviewed revision links are fixed')
assert run('SELECT sum(minutes) FROM work_allocation WHERE work_revision_id=202;').stdout.strip()=='60'
print(f'PASS: child edit waited {seconds:.2f}s for approval commit, then rejected; approved total remains60minutes.')
print('Two actual concurrent-session cases passed. This is not throughput, deadlock or production isolation testing.')
