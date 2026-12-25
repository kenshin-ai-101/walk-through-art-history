cd ~/w
X="-c:v libx264 -preset medium -crf 21 -maxrate 18M -bufsize 36M -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -movflags +faststart -shortest"
ffmpeg -v error -stats -y -framerate 30 -i film/%05d.jpg -i o/music.wav -filter_complex "[0:v]scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,split[a][b];[a]ass=o/cap.ass,fade=t=in:d=0.6,fade=t=out:st=171.6:d=1.7[c];[b]fade=t=in:d=0.6,fade=t=out:st=171.6:d=1.7[n]" -map "[c]" -map 1:a $X o/film_cap.mp4 -map "[n]" -map 1:a $X o/film_clean.mp4 > o/enc.log 2>&1; echo done >> o/enc.log
