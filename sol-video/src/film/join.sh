f=$1; cd ~/w
ffmpeg -v error -y -ss 8.3334 -i o/film_$f.mp4 -an -c copy -avoid_negative_ts make_zero o/tail_$f.mp4
printf "file 'h_$f.mp4'\nfile 'tail_$f.mp4'\n" > o/l_$f.txt
ffmpeg -v error -y -f concat -safe 0 -i o/l_$f.txt -i o/music.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart o/v2_$f.mp4
ffprobe -v error -show_entries stream=codec_name,nb_frames,duration -show_entries format=size -of csv=p=0 o/v2_$f.mp4
ffprobe -v error -select_streams v -show_entries packet=pts_time -of csv=p=0 o/v2_$f.mp4 | tr -d , | sort -n | awk -v f=$f 'NR>1&&($1-p<.032||$1-p>.035){print f,"gap at",p,$1}{p=$1}END{print f,"last",p,NR}'
