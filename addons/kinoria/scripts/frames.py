"""Decode a locally supplied recording; CSV measures every decoded frame. Optional lossless frame export for local study."""
import argparse,csv
from pathlib import Path
import cv2

def main():
 p=argparse.ArgumentParser();p.add_argument('video');p.add_argument('--out',default='captures/frames');p.add_argument('--export-all',action='store_true');a=p.parse_args();o=Path(a.out);o.mkdir(parents=True,exist_ok=True);c=cv2.VideoCapture(a.video);fps=c.get(cv2.CAP_PROP_FPS)
 if not c.isOpened() or not fps:raise SystemExit('Invalid video')
 if a.export_all:(o/'png').mkdir(exist_ok=True)
 i=0;prev=None
 with (o/'metrics.csv').open('w',newline='') as f:
  w=csv.writer(f);w.writerow(['frame','time_approx_s','luma','difference','dark_fraction','bright_fraction'])
  while True:
   ok,im=c.read()
   if not ok:break
   g=cv2.resize(cv2.cvtColor(im,cv2.COLOR_BGR2GRAY),(208,116));d=0 if prev is None else cv2.absdiff(g,prev).mean();w.writerow([i,i/fps,g.mean(),d,(g<24).mean(),(g>230).mean()]);prev=g
   if a.export_all:cv2.imwrite(str(o/'png'/f'{i:06d}.png'),im)
   i+=1
 c.release();print(i,'decoded frames')
if __name__=='__main__':main()
