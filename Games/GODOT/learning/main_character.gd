extends CharacterBody2D


const SPEED = 200.0
const JUMP_VELOCITY = -200.0
var can_dash = true
var jump_time = 0


func _physics_process(delta: float) -> void:
	# Add the gravity.
	if not is_on_floor():
		velocity += get_gravity() * delta

	# Handle jump.
	if Input.is_action_just_pressed("ui_accept"):
		velocity.y = JUMP_VELOCITY
		jump_time = 0

	if Input.is_action_pressed("ui_accept") :
		if jump_time < 0.5:
			jump_time += delta
			velocity.y += -20  # small extra push upward
		elif jump_time < 1:
			$"../Label".text = 'Pressing Too Longgg.......... STOPPPPPPPPPP'
			jump_time += delta
			velocity.y += -10
		
		else:
			$"../Label".text = ''
			
			
		
	if Input.is_action_just_released("ui_accept"):
		pass
		
		
	var direction := Input.get_axis("ui_left", "ui_right")
	
	if Input.is_action_just_pressed("dash left") or Input.is_action_just_pressed("dash right"):
		if can_dash:
			velocity.x = direction * 10000
			wait()
		else:
			print('2 Seconds Cooldown....')
		

	# Get the input direction and handle the movement/deceleration.
	# As good practice, you should replace UI actions with custom gameplay actions.
	elif direction:
		velocity.x = direction * SPEED
	else:
		velocity.x = move_toward(velocity.x, 0, SPEED)

	move_and_slide()


func wait():
	can_dash = false
	$"../Label".text = "2 Seconds Cooldown....."

	await get_tree().create_timer(2.0).timeout
	can_dash = true
	$"../Label".text = ""
